# cornerstake-dispatch

Rules and scripts for the one Claude task that serves every Cornerstake HQ builder. Private.

The task's saved prompt is one line: `Follow DISPATCH.md in this repository.` Airtable automations in each builder's base start it with `<kind>|<base id>|<record id>|<name>`. DISPATCH.md checks the base against the Clients table in the Cornerstake Owners Base, loads that builder's Settings, and hands off to the task file for the kind. Runs never commit to this repository.

Converted from bmaxwellco/lux-dispatch (Lux Builders' own tasks) starting Dec 11, 2026. Lux's tasks and repository are unchanged and separate.

| Kind | File | State |
|---|---|---|
| schedule | tasks/schedule_builder.md + scripts/build_schedule.py | converted, not yet run |
| takeoff | tasks/takeoff_runs.md + scripts/dbx.py + scripts/takeoff/rooms_lib.py | converted, not yet run; method in methods/material-takeoff.md and methods/prelim-budget-takeoff.md |
| estimate | tasks/estimate_builds.md | not converted |
| scope | tasks/scope_requests.md | not converted |
| scopepdf | tasks/scope_pdfs.md | not converted |
| specsheet, specbook | tasks/spec_sheets.md | not converted |
| bidcheck | tasks/bid_check.md | not converted |
| salespkg | tasks/sales_package.md | not converted |

Known gaps:
- `scripts/dbx.py` has no default folder: every call needs `--ns <namespace id>` (whoami and shared excepted).
- `scripts/takeoff/rooms_lib.py` carries the Template job's record id from Lux's base and a Lux upload path the cloud run does not use. Confirm the Template record id in a builder base before the first takeoff.
- Methods are copies of Lux Builders' skills made builder-neutral (methods/). Lux's house rules are kept as Cornerstake default standards (methods/default-standards.md) that each builder's Builder Standards table overrides. The kit scripts inside the methods were not changed apart from names, and have not been run from this copy.

Needs in the task's environment: DROPBOX_APP_KEY, DROPBOX_APP_SECRET, DROPBOX_REFRESH_TOKEN; api.dropboxapi.com, content.dropboxapi.com and *.airtableusercontent.com allowed; the Airtable and Dropbox connectors.

## Dropbox layout

Builder files live in the shared folder **Cornerstake Projects File**, Dropbox namespace `14266190913` (mounted in Ben Maxwell's Lux-builders account at `/Ben Maxwell/Cornerstake Projects File`). One folder per builder, one folder per job inside it:

    Cornerstake Projects File/<Builder>/<job folder>/...

Each builder base's Settings > Dropbox Projects Folder is `ns:14266190913/<Builder>`, e.g. `ns:14266190913/Redcorp`. Runs call `scripts/dbx.py --ns 14266190913 ...`, which roots every path inside that shared folder, so a run cannot reach anything outside it. The task uses the same Dropbox key as the Lux tasks for now.
