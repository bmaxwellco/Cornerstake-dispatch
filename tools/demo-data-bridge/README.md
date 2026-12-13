# Demo data bridge (base to base copy without an API token)

Used 12/12/26 to copy the sample jobs from the old demo base (`app6TWA6nk5O6avHI`) into
**Cornerstake Demo Portal** (`app1GOKVQuqXKoDoi`, a duplicate of the Master Template).

Two temporary automations, both with a "When webhook received" trigger and one script:

- `sender.js` in the source base: reads a table and posts its records in batches of 40 to the receiver,
  then posts to its own address to continue (next rows, next table).
- `receiver.js` in the target base: creates the records (pass 1), then fills linked-record fields (pass 2)
  by translating old record IDs through a temporary text field named `Old ID` on each table.

Body for both: `{"p": "<JSON string>"}`. Kick off with
`{"tables":["Vendors","Budgets",...],"ti":0,"start":0,"pass":1}` and, when every pass-1 run has finished, the same
list with `"pass":2`. `{"cmd":"fix"}` on the receiver fills select values that were skipped because the option
did not exist in the target (it also carries a small rename map).

Things learned:

- Automation scripts have no `setTimeout`; pace with a busy-wait. Airtable's webhook limit answered 429 at about
  five posts a second; 1.5 s between posts was fine.
- Automation scripts cannot create fields (`createFieldAsync` failed), so `Old ID` was added with the Airtable connector.
- Records that already exist in the target with the same record ID (template rows carried by duplication) are skipped,
  so the copy is safe to restart.
- A script change on a live automation only applies after **Update** is clicked in the Airtable UI.
- Collaborator fields are not copied. Attachments are copied by URL.
- Turn both automations off when finished; the webhook addresses are capabilities.
