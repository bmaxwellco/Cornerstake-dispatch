# Interface pages in the Cornerstake Master Template

The master (`appzUP4AFvwjSjojw`) was copied from Lux Builders, so each coded page still points at Lux's own code object (same block ID and release). Never call `build_custom_element` on one of those block IDs: it is Lux's live page.

Each coded page gets a new code object in the master, in the Cornerstake look, on a new page. The old Lux-linked page is removed only when Ben says so.

## Method (proved on Bid Pipeline, 12/11/26)

1. Find the page's row in Owners Base > Lux Interface Sync (`tbl2qZFm2E20NDEbL`) by Lux Page ID. It gives the demo base (`app6TWA6nk5O6avHI`) page, element and block: the Cornerstake-look version kept by the weekly Lux sync.
2. Read the demo source. The workspace cannot download it and Code by Zapier is not available in chat sessions, so: `describe_custom_element` on the demo element for a fresh link (10 minutes), open the storage bucket's root in Chrome, `fetch` the link there, unzip `source.tsx` in the page, put the text in `window.name`, navigate the same tab to a plain HTML page, write `window.name` into a `<pre>`, and read it with get_page_text. Indentation is lost; nothing else is.
3. Change only what is builder-specific:
   - add the Settings table (`tbl0dq2LqgK5LPSG7`) and read the Live row: Builder Name `fldHT0mJv3tp0M1EY`, Brand Logo `flddlfui9NH3MqJbJ`, Brand Accent Color `fldWaJfwMt7pHxfuL`;
   - "Demo Builder Co." in the eyebrow and footer becomes the builder name (left out when empty);
   - `ACCENT` and `ACCENT_TINT` become `let`, set at the top of the main component from Settings (default Cornerstake teal); the Cornerstake mark keeps the default teal;
   - the header shows the builder's logo when Settings has one, else the Cornerstake mark;
   - demo base ID and demo page IDs in links become the master's (page IDs from the table below; use `base.id` for the base).
4. `create_custom_element` in the master, `build_custom_element` with the full source, then `create_page` in the same interface with the demo element's config plus the Settings table.
5. Check Lux's release for that page is unchanged, and look at the new page.

## Pages

| Interface | Page | Old page (Lux-linked) | New page | New block | State |
|---|---|---|---|---|---|
| Bidding & Vendor Management | Bid Pipeline | pagWSnzLmOwYvdiEG | pagNZLUe9ticNzaDz ("Bid Pipeline (Cornerstake)") | blkxwDKEo1ng3DItK | built 12/11/26, draft (not published); renders with no bids in the master |
| Bidding & Vendor Management | House Plans & Specs | pagcq1kjeCZdteqU8 | pagDgzW8L0THZMYXH ("House Plans & Specs (Cornerstake)") | blkbrsDpsIKUb8KM6 | built 12/12/26, draft (not published); renders with no jobs in the master; source saved in interfaces/src/house-plans-and-specs.tsx |
| Bidding & Vendor Management | Scope & Bid Review | pagsZMcOQBnaHdTUI | pagRFwMopIxWVyQtA ("Scope & Bid Review (Cornerstake)") | blkELehuwNicbnf8B | built 12/12/26 from Lux's own source, draft (not published); source saved in interfaces/src/scope-and-bid-review.tsx |
| Client Work | Homeowner Weekly Update | pagAoBxtwF3qO99gG | pagLS0Pbwxvxo9o8s ("Homeowner Weekly Update (Cornerstake)") | blk6WSZNhyLUxrbGR | built 12/12/26 from Lux source, draft (not published); needs `recharts` 2.15.3 as a dependency; footer shows the builder name (Cornerstake HQ when Settings has none); source in interfaces/src/homeowner-weekly-update.tsx |
| Client Work | Sales Package | pagG9kWbdrDvR53lK | pagtpULqJx5NjwXsX ("Sales Package (Cornerstake)") | blkXphJBAoxalCSGx | built 12/12/26 from Lux source, draft (not published); "emailed to Austin, Isabella and Ben" now reads Settings > Sales Package Email; Drop screenshots link built from base.id + Interface Page IDs; source in interfaces/src/sales-package.tsx |
| Client Work | Sales Estimate Builder | pagJ5y5b8sSIBjzrM | pag7AS0rkf2I9A9ko ("Sales Estimate Builder (Cornerstake)") | blkLbCgpBLJp4mivL | built 12/12/26 from Lux source, draft (not published); added a Cornerstake footer that is hidden when printing; source in interfaces/src/sales-estimate-builder.tsx |
| Client Work | Change Order Authorization | pagduNL3a3Exr2SPg | pagpD0QAt78bNuZT4 ("Change Order Authorization (Cornerstake)") | blkCS6G2BVa9Ssu0w | built 12/12/26 from Lux source, draft; contractor signature line uses Settings > Legal Entity Name (else Builder Name); "Licensed General Contractor" removed from the footer; New Change Order link built from base.id; Send for signature still depends on the unconverted Zapier e-sign automation |
| Client Work | Change Orders - Home Owners | pagyqRuDG0I5cLkDV | pag0U0anJqMXN7leg ("Change Orders - Home Owners (Cornerstake)") | blk5K4Jjh8wOFwQ1A | built 12/12/26 from Lux source, draft; "Lux initiated" / "Lux cost" labels read "Builder"; the field itself is still named with Lux in the table |
| Design and Materials | Bid Room - Materials | pagk73cYBjwgY4UPS | pagU1f6uSTCe0r8EL ("Bid Room - Materials (Cornerstake)") | blki3aQlDZzSdPLrs | built 12/12/26 from Lux source, draft; Lux's hardcoded vendor (Jamie Voigt) replaced by Settings > Materials Budget Owner, matched by vendor name, blank = every budget line; eyebrow still reads "Bidding & Vendor Management" as in Lux's source; source in interfaces/src/bid-room-materials.tsx |
| Design and Materials | Finish Selections | pagyVtrWX2gok6VTF | pagGrPVpdY9CHWknM ("Finish Selections (Cornerstake)") | blkN7sEdyifRjgUd0 | built 12/12/26 from Lux source, draft; same Materials Budget Owner setting for the approved-bids card; footer "Licensed General Contractor · Confidential client document" replaced by "Prepared for <builder> · Internal document"; source in interfaces/src/finish-selections.tsx |
| Renderings and Specs | Review & Spec Sheets | pag3wKRSRzzDEBKDr | pagEqfuVTG1ZCLtgO ("Review & Spec Sheets (Cornerstake)") | blktn1JsI3HxzIfC9 | built 12/12/26 from Lux source, draft; no Lux-specific values beyond branding; source in interfaces/src/review-and-spec-sheets.tsx |
| Renderings and Specs | Rendering Pipeline | pagFaB5UE7OCYEnMV | pagvX4hz5eB2oZeC5 ("Rendering Pipeline (Cornerstake)") | blktYoBAOnEdyMAWO | built 12/12/26 from Lux source, draft; source in interfaces/src/rendering-pipeline.tsx |
| Schedule Management (PM) | Daily Reports | pagCF8BWDwzBrTmnP | pagAjV7Q8SCrkXLmW ("Daily Reports (Cornerstake)") | blk2kwHa9D8GFbdRi | built 12/12/26 from Lux source, draft; CSS-class page with its own conversion; Lux read `base.tables[0]`, now names the Daily Log table because Settings is also on the page; accent set through a CSS variable; source in interfaces/src/daily-reports.tsx |
| Schedule Management (PM) | Project Schedules | pagydWEPjinx5C8L6 | pagqsL2DhMlxbeBYz ("Project Schedules (Cornerstake)") | blkyaQjaYmJSLqoer | built 12/12/26 from Lux source, draft; job statuses in CONFIG (Under Construction, Bidding, Planning, Punch List - complete) are Lux's; source in interfaces/src/project-schedules.tsx |
| Accounting & Draws | Draw Manager | pag7QXc7fa6bS6GmS | pag5d8UXSX8ZCknnP ("Draw Manager (Cornerstake)") | blkEzpeJ0g4rsz4Wt | built 12/12/26 from Lux source, draft; printed check register and AIA G702 show the builder logo, or the Cornerstake mark until Settings has one; homeowner contract type is matched by choice ID sel2odrbDESpOnGGi (same in copied bases) with the "Homeowner" name prefix as fallback; source in interfaces/src/draw-manager.tsx |
| Accounting & Draws | Check Printer | pagDual4yQrCvXXBr | pag9dxWobcoEFy8PQ ("Check Printer (Cornerstake)") | blkM7voELHyTiOfMu | built 12/12/26 from Lux source, draft; Lux's page has no branding (prints on pre-printed check stock), so the code is unchanged apart from naming the Check Register table by ID and default field pickers (payee = Subcontractor Name, Date, Draw Amount, memo = Description, Invoice #); no check number default; no Settings read; source in interfaces/src/check-printer.tsx |
| Accounting & Draws | Draw Builder | pagTv3UatsBYrmrml | pagH3kksDgKwx89HZ ("Draw Builder (Cornerstake)") | blkAjA2V1mWLtkxvU | built 12/12/26 from Lux source, draft; source in interfaces/src/draw-builder.tsx |
| Accounting & Draws | Draw Approval | pagCd1vi5WMFaafUD | pagNvR51B5Ggqbx70 ("Draw Approval (Cornerstake)") | blkqnDEnREsDtLlDR | built 12/12/26 from Lux source, draft; keeps Lux's status and approval option names; source in interfaces/src/draw-approval.tsx |
| Accounting & Draws | Draw Status | pagFAxPQTZIllxq6W | pagkKzTJZVVqWbw8J ("Draw Status (Cornerstake)") | blkzmumOE4ODX9pGZ | built 12/12/26 from Lux source, draft; the page titles itself "Draw Overview" as in Lux; source in interfaces/src/draw-status.tsx |
| Accounting & Draws | Check Register | pagSa1FGbWTejHtr3 | pagg8K0PIUHrCA7TO ("Check Register (Cornerstake)") | blk75CXPJu6XyH2oO | built 12/12/26 from Lux source, draft; editable, can add and delete lines; the Row type needed subId added (Airtable's build type-checks, esbuild does not); source in interfaces/src/check-register.tsx |

13 more coded pages to do (33 in all, checked 12/12/26): Operations 10, Portals 3. Accounting & Draws is finished (six coded pages). Bidding & Vendor Management is finished: its fourth page, New Bid Room, is a plain Airtable form. Estimating and Mobile Dashboard have no coded pages (list pages and forms only), so nothing to rebuild there; the Estimating list page is still named "Lux Standards". Client Work is finished (five coded pages; Sales Renderings is a plain list page). Design and Materials is finished (two coded pages). Renderings and Specs and Schedule Management are finished (two coded pages each). Order: Schedule Management, Accounting & Draws, Operations, Portals.

## Learned on page 2 (12/12/26)

- **Reading the source:** get_page_text cuts off at 50,000 characters. Read the first part, then set the `<pre>` to `window.name.slice(47000)` and read the tail. A result over about 50 KB is saved to a file in the workspace, which lets a script make the edits.
- **Links to other pages:** pages no longer carry page IDs in code. They read Settings > Interface Page IDs (`fldTcmzmfibsXKyXA`), a JSON map of page title to page ID, and build links with `base.id`. A link with no entry is hidden. Add each new page to that map in the master's Live row, and repoint a title when its old Lux-linked page is replaced.
- **Field IDs can differ three ways.** The demo base has its own IDs for fields added after it was copied (Owners Base > Lux Schema Map, Notes column, "Lux=demo" pairs). The master is also behind Lux: Finish Schedule `fldV3wk411vCPyVOc` (needs a decision) exists in Lux and the demo base but not in the master, so it was left out of the page config and the page shows no "need a decision" count. Check every field ID in a page's config against the master before `create_page`; the error names the first missing one.
- **Cost:** a 55 KB page takes roughly one full chat pass (read once, write once). Budget one or two pages per pass.

## Changed on page 3 (12/12/26)

- **Source is now Lux, not the demo base.** Ben: the demo base is old and will be replaced after these rebuilds, so ignore it. Read the page's source from the Lux element (`describe_custom_element` on the Lux base, read-only) and convert the Lux look to the Cornerstake look by script: fonts to Inter Tight, `#F58F2D` to `var(--orange)` (set from Settings accent on the root), ink `#14171A`, Lux logo to builder logo or Cornerstake mark, "Lux" fallbacks to the Settings builder name, "Ask Ben" to "Ask your Cornerstake contact", footer to CORNERSTAKE HQ. Field and table IDs match the master as they are; no ID mapping needed.
- **Reading the source without a second site:** other sites could not be opened from the storage tab. Stay on the storage page: replace the XML root with an XHTML `html/body/pre`, set the `<pre>` to a chunk cut on a newline (about 40,000 characters) plus filler so the output passes 50 KB and is saved to a file, then join the parts in the workspace.
- **Same field, different ID (corrected 12/12/26):** the master has the Vendor Request Type / Sent On / Due / Status / Log fields on Bid Room, but under its own IDs (`fldfehQAZurCw6uVS`, `fldNiLbzByBhfRUcB`, `fld5bhwnzf8jgzj4K`, `fld3495YTdxt1vsjt`, `fld4k4nyLYALNsRmu`), not Lux's. When `create_page` says a Lux field ID is not found, look for the field by name in the master before calling it missing. The page finds these by name; the master's IDs are in the page's Bid Room field list.
- Two Lux-timed lines remain in the page text: "Claude picks it up at 5:52 AM on weekdays" and "Rebid email at 7:00 AM". They describe Lux's schedule; update when the Cornerstake task times are set.

- **Dependencies:** read `package.json` from the same zip before building; a page that imports a library (Homeowner Weekly Update uses recharts) needs it passed in `dependencies`.
- `interfaces/src/_convert-sales-package.example.py` is the conversion script used for Sales Package; copy it as the starting point for the next page (same palette, fonts, mark and Settings block).

## Learned on the Design and Materials pages (12/12/26)

- New Settings field **Materials Budget Owner** (`fldUA9Vuwy8WIxvg2`, text): the vendor whose budget lines the two pages total. Lux hardcoded a vendor record ID; record IDs differ per builder, so the pages match on the vendor's name (case-insensitive). Blank totals every line.
- The mark replacement in the conversion script must stop at the mark function's own closing brace. Cutting to the next `function` dropped `type Attachment` and `const FONT_CSS`, which sat between them. Fixed in `_convert-change-orders.example.py`; the earlier pages had nothing in that gap.
- Look for hardcoded `rec…` IDs in every Lux source, not only `fld…` and `pag…`.

## Learned on pages 11 to 15 (12/12/26)

- Fetch several sources in one Chrome call, then read all the parts in one batch: the combined output is saved to a file instead of landing in the conversation.
- A page that reads `base.tables[0]` breaks once Settings is added to its config. Name the table by ID.
- Code backups also go to Dropbox: Cornerstake Projects File > _Master Template > Interface Code.
