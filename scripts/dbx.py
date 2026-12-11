#!/usr/bin/env python3
"""Small Dropbox API helper for Cornerstake cloud tasks (no computer bridge needed).

Auth: env DROPBOX_APP_KEY, DROPBOX_APP_SECRET, DROPBOX_REFRESH_TOKEN (task secrets).
A short-lived access token is fetched from the refresh token and cached in /tmp.

Namespaces (Dropbox-API-Path-Root header). Paths are relative to the namespace root:
  --ns <digits>  -> the builder's namespace id (required; from Settings > Dropbox Projects Folder)
  --ns home      -> no Path-Root header (the account's own root)

Commands (JSON on stdout where useful):
  whoami                          account name/email and root_info (to find namespace ids)
  shared                          shared/team folders the account can see, with namespace ids
  list <path> [--recursive]       entries: name, path, tag, size, modified
  search <query> [<path>] [--folders]   filename search (newest first)
  meta <path>                     metadata incl. size
  download <path> <local>         one file
  getdir <path> <localdir>        whole folder via download_zip, unzipped into <localdir>
  upload <local> <path>           overwrite mode; upload session above 140 MB
  putdir <localdir> <path>        upload every file under <localdir> (keeps subfolders)
  move <from> <to>                files/move_v2, autorename false (for _superseded)
  copy <from> <to>                files/copy_v2, autorename false (keep a dated copy before overwriting a linked file)
  mkdir <path>                    create folder (no error if it exists)
  link <path>                     temporary direct link (valid 4 hours) for Airtable attachments

There is deliberately NO delete command and no files/delete call anywhere in this file.
"""
import io
import json
import os
import sys
import time
import zipfile

import requests

API = os.environ.get("DBX_API_BASE", "https://api.dropboxapi.com")
CONTENT = os.environ.get("DBX_CONTENT_BASE", "https://content.dropboxapi.com")
NAMESPACES = {}
TOKEN_CACHE = "/tmp/.dbx_token.json"
CHUNK = 64 * 1024 * 1024
SESSION_THRESHOLD = 140 * 1024 * 1024

_ns = None


def die(msg, code=1):
    print(f"dbx: {msg}", file=sys.stderr)
    sys.exit(code)


def access_token():
    try:
        with open(TOKEN_CACHE) as f:
            c = json.load(f)
        if c.get("expires_at", 0) > time.time() + 300:
            return c["access_token"]
    except Exception:
        pass
    key = os.environ.get("DROPBOX_APP_KEY")
    secret = os.environ.get("DROPBOX_APP_SECRET")
    refresh = os.environ.get("DROPBOX_REFRESH_TOKEN")
    if not (key and secret and refresh):
        die("DROPBOX_APP_KEY / DROPBOX_APP_SECRET / DROPBOX_REFRESH_TOKEN are not set in this environment")
    r = requests.post(f"{API}/oauth2/token", data={
        "grant_type": "refresh_token", "refresh_token": refresh,
        "client_id": key, "client_secret": secret}, timeout=60)
    if r.status_code != 200:
        die(f"token refresh failed {r.status_code}: {r.text[:300]}")
    j = r.json()
    c = {"access_token": j["access_token"], "expires_at": time.time() + int(j.get("expires_in", 14400))}
    fd = os.open(TOKEN_CACHE, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as f:
        json.dump(c, f)
    return c["access_token"]


def headers(extra=None, root=True):
    h = {"Authorization": f"Bearer {access_token()}"}
    if root and _ns:
        h["Dropbox-API-Path-Root"] = json.dumps({".tag": "namespace_id", "namespace_id": _ns})
    if extra:
        h.update(extra)
    return h


def norm(path):
    """Dropbox wants '' for the root and '/x/y' otherwise. Accepts 'ns:<id>//x/y' too."""
    global _ns
    p = path.strip()
    if p.startswith("ns:"):
        ns, _, rest = p[3:].partition("/")
        _ns = ns
        p = rest
    p = "/" + p.strip("/")
    return "" if p == "/" else p


def call(endpoint, body, base=None, data=None, arg=None, stream=False, root=True, retries=4):
    """POST with retry on 429 / 5xx. RPC endpoints get JSON body; content endpoints get Dropbox-API-Arg."""
    if "delete" in endpoint:
        die("delete endpoints are not allowed in this helper")
    url = f"{base or API}/2/{endpoint}"
    for attempt in range(retries + 1):
        if arg is not None:
            h = headers({"Dropbox-API-Arg": json.dumps(arg, ensure_ascii=True)}, root)
            if data is not None:
                h["Content-Type"] = "application/octet-stream"
            r = requests.post(url, headers=h, data=data, stream=stream, timeout=600)
        else:
            r = requests.post(url, headers=headers(root=root), json=body, timeout=120)
        if r.status_code == 429 or r.status_code >= 500:
            wait = int(r.headers.get("Retry-After", 2 ** attempt * 2))
            if attempt < retries:
                time.sleep(min(wait, 60))
                if hasattr(data, "seek"):
                    data.seek(0)
                continue
        if r.status_code != 200:
            die(f"{endpoint} failed {r.status_code}: {r.text[:500]}")
        return r
    die(f"{endpoint} kept failing")


def entry(e):
    return {"name": e["name"], "path": e.get("path_display"), "tag": e[".tag"],
            "size": e.get("size"), "modified": e.get("server_modified"), "id": e.get("id")}


def cmd_list(path, recursive=False):
    r = call("files/list_folder", {"path": norm(path), "recursive": recursive, "limit": 2000}).json()
    out = [entry(e) for e in r["entries"]]
    while r.get("has_more"):
        r = call("files/list_folder/continue", {"cursor": r["cursor"]}).json()
        out += [entry(e) for e in r["entries"]]
    out.sort(key=lambda e: (e["path"] or "").lower())
    return out


def cmd_search(query, path="", folders=False):
    opts = {"path": norm(path), "filename_only": True, "max_results": 200}
    if folders:
        opts["file_categories"] = [{".tag": "folder"}]
    r = call("files/search_v2", {"query": query, "options": opts}).json()
    out = [entry(m["metadata"]["metadata"]) for m in r.get("matches", [])]
    while r.get("has_more") and len(out) < 1000:
        r = call("files/search/continue_v2", {"cursor": r["cursor"]}).json()
        out += [entry(m["metadata"]["metadata"]) for m in r.get("matches", [])]
    return out


def cmd_meta(path):
    return entry(call("files/get_metadata", {"path": norm(path)}).json())


def cmd_download(path, local):
    r = call("files/download", None, base=CONTENT, arg={"path": norm(path)}, stream=True)
    os.makedirs(os.path.dirname(os.path.abspath(local)), exist_ok=True)
    with open(local, "wb") as f:
        for chunk in r.iter_content(1 << 20):
            f.write(chunk)
    meta = json.loads(r.headers.get("Dropbox-API-Result", "{}"))
    size = os.path.getsize(local)
    if meta.get("size") is not None and meta["size"] != size:
        die(f"size mismatch for {path}: dropbox {meta['size']} local {size}")
    return {"path": meta.get("path_display", path), "local": local, "size": size}


def cmd_getdir(path, localdir):
    r = call("files/download_zip", None, base=CONTENT, arg={"path": norm(path)})
    z = zipfile.ZipFile(io.BytesIO(r.content))
    os.makedirs(localdir, exist_ok=True)
    files = []
    for info in z.infolist():
        # zip entries are "<folder name>/..."; drop the top folder, refuse anything unsafe
        parts = info.filename.split("/", 1)
        rel = parts[1] if len(parts) > 1 else ""
        if not rel or info.is_dir():
            continue
        dest = os.path.abspath(os.path.join(localdir, rel))
        if not dest.startswith(os.path.abspath(localdir) + os.sep):
            die(f"unsafe path in zip: {info.filename}")
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with z.open(info) as src, open(dest, "wb") as out:
            out.write(src.read())
        files.append(rel)
    return {"path": path, "local": localdir, "files": sorted(files)}


def cmd_upload(local, path):
    size = os.path.getsize(local)
    dest = norm(path)
    commit = {"path": dest, "mode": "overwrite", "autorename": False, "mute": True}
    with open(local, "rb") as f:
        if size <= SESSION_THRESHOLD:
            r = call("files/upload", None, base=CONTENT, arg=commit, data=f)
            meta = r.json()
        else:
            r = call("files/upload_session/start", None, base=CONTENT, arg={"close": False}, data=f.read(CHUNK))
            sid = r.json()["session_id"]
            offset = f.tell()
            while size - offset > CHUNK:
                call("files/upload_session/append_v2", None, base=CONTENT,
                     arg={"cursor": {"session_id": sid, "offset": offset}, "close": False}, data=f.read(CHUNK))
                offset = f.tell()
            r = call("files/upload_session/finish", None, base=CONTENT,
                     arg={"cursor": {"session_id": sid, "offset": offset}, "commit": commit}, data=f.read())
            meta = r.json()
    if meta.get("size") != size:
        die(f"upload size mismatch for {path}: local {size} dropbox {meta.get('size')}")
    return entry(meta)


def cmd_putdir(localdir, path):
    out = []
    base = norm(path)
    for root, _, names in os.walk(localdir):
        for n in sorted(names):
            lp = os.path.join(root, n)
            rel = os.path.relpath(lp, localdir).replace(os.sep, "/")
            out.append(cmd_upload(lp, f"{base}/{rel}"))
    return out


def cmd_move(src, dst):
    r = call("files/move_v2", {"from_path": norm(src), "to_path": norm(dst), "autorename": False}).json()
    return entry(r["metadata"])


def cmd_copy(src, dst):
    # files/copy_v2: keeps the original in place, so a public shared link on it keeps working
    # after the original is overwritten with a new version (Ben 12/9/26: Spec Book Link in bid emails).
    r = call("files/copy_v2", {"from_path": norm(src), "to_path": norm(dst), "autorename": False}).json()
    return entry(r["metadata"])


def cmd_mkdir(path):
    p = norm(path)
    url = f"{API}/2/files/create_folder_v2"
    r = requests.post(url, headers=headers(), json={"path": p, "autorename": False}, timeout=60)
    if r.status_code == 409 and "conflict" in r.text:
        return {"path": path, "created": False}
    if r.status_code != 200:
        die(f"create_folder_v2 failed {r.status_code}: {r.text[:300]}")
    return {"path": r.json()["metadata"]["path_display"], "created": True}


def cmd_link(path):
    r = call("files/get_temporary_link", {"path": norm(path)}).json()
    return {"url": r["link"], "filename": r["metadata"]["name"], "size": r["metadata"].get("size")}


def cmd_whoami():
    r = call("users/get_current_account", None, root=False).json()
    return {"name": r["name"]["display_name"], "email": r.get("email"), "root_info": r.get("root_info")}


def cmd_shared():
    r = call("sharing/list_folders", {"limit": 1000}, root=False).json()
    out = [{"name": f["name"], "namespace_id": f.get("shared_folder_id"), "path": f.get("path_lower")}
           for f in r.get("entries", [])]
    while r.get("cursor"):
        r = call("sharing/list_folders/continue", {"cursor": r["cursor"]}, root=False).json()
        out += [{"name": f["name"], "namespace_id": f.get("shared_folder_id"), "path": f.get("path_lower")}
                for f in r.get("entries", [])]
    return out


def main(argv):
    global _ns
    args = list(argv)
    flags = {a for a in args if a in ("--recursive", "--folders")}
    args = [a for a in args if a not in flags]
    if "--ns" in args:
        i = args.index("--ns")
        v = args[i + 1]
        if v != "home" and not v.isdigit():
            die("--ns must be a namespace id (digits) or home")
        _ns = None if v == "home" else v
        del args[i:i + 2]
    elif args and args[0] not in ("whoami", "shared"):
        die("--ns <namespace id> is required: there is no default folder. Read it from the builder's Settings > Dropbox Projects Folder.")
    if not args:
        print(__doc__)
        return
    cmd, rest = args[0], args[1:]
    need = {"list": 1, "search": 1, "meta": 1, "download": 2, "getdir": 2, "upload": 2,
            "putdir": 2, "move": 2, "copy": 2, "mkdir": 1, "link": 1, "whoami": 0, "shared": 0}
    if cmd not in need:
        die(f"unknown command {cmd!r} (no delete command exists by design)")
    if len(rest) < need[cmd]:
        die(f"{cmd} needs {need[cmd]} argument(s)")
    if cmd == "list":
        res = cmd_list(rest[0], "--recursive" in flags)
    elif cmd == "search":
        res = cmd_search(rest[0], rest[1] if len(rest) > 1 else "", "--folders" in flags)
    elif cmd == "whoami":
        res = cmd_whoami()
    elif cmd == "shared":
        res = cmd_shared()
    else:
        res = globals()[f"cmd_{cmd}"](*rest[:need[cmd]])
    print(json.dumps(res, indent=1, ensure_ascii=False))


if __name__ == "__main__":
    main(sys.argv[1:])
