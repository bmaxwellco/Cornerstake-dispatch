# cornerstake-dispatch

Rules and scripts for the one Claude task that serves every Cornerstake HQ builder. Private.

The task's saved prompt is one line: `Follow DISPATCH.md in this repository.` Airtable automations in each builder's base start it with `<kind>|<base id>|<record id>|<name>`. DISPATCH.md checks the base against the Clients table in the Cornerstake Owners Base, loads that builder's Settings, and hands off to the task file for the kind. Runs never commit to this repository.

Converted from bmaxwellco/lux-dispatch (Lux Builders' own tasks) starting Dec 11, 2026. Lux's tasks and repository are unchanged and separate.

| Kind | File | State |
|---|---|---|
| schedule | tasks/schedule_builder.md + scripts/build_schedule.py | converted, not yet run |
| takeoff | tasks/takeoff_runs.md + scripts/dbx.py + scripts/takeoff/rooms_lib.py | converted, not yet run; uses the lux-material-takeoff skill as the method |
| estimate | tasks/estimate_builds.md | not converted |
| scope | tasks/scope_requests.md | not converted |
| scopepdf | tasks/scope_pdfs.md | not converted |
| specsheet, specbook | tasks/spec_sheets.md | not converted |
| bidcheck | tasks/bid_check.md | not converted |
| salespkg | tasks/sales_package.md | not converted |

Known gaps:
- `scripts/dbx.py` has no default folder: every call needs `--ns <namespace id>` (whoami and shared excepted).
- `scripts/takeoff/rooms_lib.py` carries the Template job's record id from Lux's base and a Lux upload path the cloud run does not use. Confirm the Template record id in a builder base before the first takeoff.
- The takeoff method lives in the lux-material-takeoff skill, which carries Lux's calibrated architects and standards. The task file tells the run to use the builder's Builder Standards instead, but the skill has not been rewritten for other builders.

Needs in the task's environment: DROPBOX_APP_KEY, DROPBOX_APP_SECRET, DROPBOX_REFRESH_TOKEN; api.dropboxapi.com, content.dropboxapi.com and *.airtableusercontent.com allowed; the Airtable and Dropbox connectors.
