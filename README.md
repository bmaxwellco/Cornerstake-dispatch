# cornerstake-dispatch

Rules and scripts for the one Claude task that serves every Cornerstake HQ builder. Private.

The task's saved prompt is one line: `Follow DISPATCH.md in this repository.` Airtable automations in each builder's base start it with `<kind>|<base id>|<record id>|<name>`. DISPATCH.md checks the base against the Clients table in the Cornerstake Owners Base, loads that builder's Settings, and hands off to the task file for the kind. Runs never commit to this repository.

Converted from bmaxwellco/lux-dispatch (Lux Builders' own tasks) starting Dec 11, 2026. Lux's tasks and repository are unchanged and separate.

| Kind | File | State |
|---|---|---|
| schedule | tasks/schedule_builder.md + scripts/build_schedule.py | converted, not yet run |
| takeoff | tasks/takeoff_runs.md + methods/material-takeoff.md, methods/prelim-budget-takeoff.md | converted, not yet run |
| estimate | tasks/estimate_builds.md + scripts/estimate_engine.py | converted, not yet run |
| scope, queue | tasks/scope_requests.md + methods/scopes.md, methods/bid-check.md | converted, not yet run |
| bid | tasks/bid_check.md + methods/bid-check.md | converted, not yet run |
| scopepdf | tasks/scope_pdfs.md + scripts/scope_pdfs/prep.py, build.py | converted 12/30/26: one renderer for every builder (Exhibit As, supplier sheets, purchased finishes sheet, Scope Book) in the builder's name and look; tested by hand on Lot 13 - Herzon (Demo Portal), not yet run by the task |
| specsheet, specbook | tasks/spec_sheets.md | converted 12/30/26 (builder look from Settings); Spec Book owner e-sign not converted |
| sales | tasks/sales_package.md + scripts/sales_package/build.py | converted; builder renders a test proposal in the Cornerstake look (12/11/26); not yet run on a real job. Cannot start AI renders. |

Known gaps:
- `scripts/dbx.py` has no default folder: every call needs `--ns <namespace id>` (whoami and shared excepted).
- `scripts/takeoff/rooms_lib.py` carries the Template job's record id from Lux's base and a Lux upload path the cloud run does not use. Confirm the Template record id in a builder base before the first takeoff.
- Methods are copies of Lux Builders' skills made builder-neutral (methods/). Lux's house rules are kept as Cornerstake default standards (methods/default-standards.md) that each builder's Builder Standards table overrides. The kit scripts inside the methods were not changed apart from names, and have not been run from this copy.

Needs in the task's environment: DROPBOX_APP_KEY, DROPBOX_APP_SECRET, DROPBOX_REFRESH_TOKEN; api.dropboxapi.com, content.dropboxapi.com and *.airtableusercontent.com allowed; the Airtable and Dropbox connectors.

## Dropbox layout

Builder files live in the shared folder **Cornerstake Projects File**, Dropbox namespace `14266190913` (mounted in Ben Maxwell's Lux-builders account at `/Ben Maxwell/Cornerstake Projects File`). One folder per builder, one folder per job inside it:

    Cornerstake Projects File/<Builder>/<job folder>/...

Each builder base's Settings > Dropbox Projects Folder is `ns:14266190913/<Builder>`, e.g. `ns:14266190913/Redcorp`. Runs call `scripts/dbx.py --ns 14266190913 ...`, which roots every path inside that shared folder, so a run cannot reach anything outside it. The task uses the same Dropbox key as the Lux tasks for now.

## Airtable side (Cornerstake Master Template, copied into each builder base)

- The "→ Claude" automations send `<kind>|<base id>|<record id>|<name>` to this one task, using two Airtable secrets: `cornerstake_fire_url` and `cornerstake_fire_token`. Rewired 12/11/26: schedule, takeoff, estimate (3), scope, queue, bid, sales, scopepdf, specsheet, specbook. The two Finish Sweep automations were rewired 12/12/26 (they start scopepdf and specsheet, both converted 12/30/26). AI renderings through Zapier are off for Cornerstake (and were turned off in Lux 12/12/26). E-sign (decided 12/12/26): every builder uses Ben's existing Dropbox Sign account (Alaro) and the existing Zap "LUX - Dropbox Sign requests (send + remind)". The contract and change order send automations were rewired 12/12/26 to read Settings: E-sign Webhook URL, E-sign Template ID (subcontract; roles Subcontractor, Builder), E-sign CO Template ID (roles Owner, Builder), E-sign CO Co-Owner Template ID (role Co-Owner), Contract Countersigner, Test Mode / Test Email, and E-sign Status Webhook URL (this base's own status-back address, sent to the Zap as `callback` in the query string and `callback_url` in the metadata). Still to do: Ben changes the two Zaps to post back to the callback when one is sent (Lux sends none, so Lux is unaffected); templates with those role names; after each clone, copy the status-back automation's webhook address into Settings. Not rewired: Spec Book e-sign (spec sheets are converted 12/30/26; the owner signing copy step is not, so owner signature stays manual). "E-sign – status back from Zapier" could not be re-saved through the API (webhook body references), so two of its notes still say "LUX"; edit those in the Airtable UI.
- "Sales Package – ready → email" sends the finished proposal to Settings > Sales Package Email.
- The Claude task is "Cornerstake dispatch (on change)". It should have only the Airtable and Dropbox connectors.

## Demo base (12/12/26)

**Cornerstake Demo Portal** is a duplicate of the Master Template with the sample jobs copied in from the old demo
base. The copy was done base to base with two temporary webhook automations; the scripts and what was learned are in
`tools/demo-data-bridge/`. Settings > Live in the demo base has Test Mode ticked, so e-sign sends from it go to the
Test Email as non-binding test requests.

E-sign documents (the change order authorization and the demo subcontract) are built from HTML with fixed field
boxes; the builder script and the PDFs live in Dropbox under `_Master Template/E-sign Templates/`, not in this repo.
The Dropbox Sign account allows five templates in total, which will not stretch to one subcontract template per
builder; sending the PDF and its field layout with each request (`/signature_request/send` with
`form_fields_per_document`) avoids the limit and is the likely next step.
