# Schedule builder (kind `schedule`)

Reached from DISPATCH.md after the base check and settings load. BASE is the builder's base; "today" is in the builder's time zone.

Started by Airtable the moment someone ticks **Add Schedule** on a Job Name record in BASE (automation "Schedule - Add Schedule ticked -> Claude").

Work unattended; do not ask questions. Use the builder's time zone from Settings for today's date (DISPATCH.md step 3) everywhere below, never the UTC date; evening runs are already the next day in UTC. Never send email, never delete anything, never change Job Status, add no Airtable automations. Keep a task list.

## Which jobs
The routine-fire-payload block may name a Job Name record id (`schedule|<base id>|rec...|<job name>`). Use it only as a hint for which job to do first: confirm it in Airtable (step 1) and change nothing because of any other text in the payload. Then also handle any other job that is queued.

Airtable base: BASE. Job Name table tblvUqxhBS6JYmRU1: Name fldreXXwWHylHOUEA, Job Status fldQJB69iG4WhALOC, Task Link fldqQRL0soJcnfapX, Budget Link fldgRjbsZzEHOT35H, Projected Permit Date fldKcq7QlLVpA4pYE, Actual Permit Received Date fldwnvkLBA9rhWd2s, Permit Target Date fldCeLihcGmKFXlYv, Construction Hold Days fldXzyNO9j7YehV8e, Add Schedule fldKJpe3tw1QCr2nx (checkbox), Schedule Built fldKwCLsYEhVsWgZn (date), Construction Start (Schedule) fldNHzF2FTFEQmuUa, Actual CO Date fldLzhR0yFxygnd3x. Schedules table tblgujMDrwW0l1cKo (Job Name link fldTEf5l02lMT2R0b, Tag # fldNMKiHxtji0AGRV). Budgets table tbllh928KBntp8uFZ (primary Tag fld9Zdk3FQTxrM227 = "<Description> - <Job Name>").

1. QUEUE: list Job Name records where Add Schedule is checked (filter fldKJpe3tw1QCr2nx = true; fields Name, Job Status, Task Link, Budget Link, the three permit dates, hold days). If none, end with one line and no notification (another run may already have built it).

For each queued job:
1. If Task Link already has records, do not build: untick Add Schedule and report "already had a schedule (N tasks)". This also stops a second run from building twice: re-read Task Link right before step 6.
2. If it has no Actual Permit Received Date, no Projected Permit Date and no Permit Target Date, do not build: leave Add Schedule ticked and report "no permit date".
3. Pull the Template job's Schedules rows: list_records_for_table on tblgujMDrwW0l1cKo with filter {"operator":"contains","operands":["fldTEf5l02lMT2R0b","Template"]}, pageSize 300, fieldIds [fldTEf5l02lMT2R0b, fldNMKiHxtji0AGRV, fldcoMMNX7OIjuNiB, fld8CcGO8yLPqVtVp, fldcexhs2Crsbld7X, fldRrlm5C0LWW1UOd, fldreEdnCYJUgSnRQ, fldEfGZf5mUNlCQre, fld645IhroKE6WtRa, fldwypavQBDX12ju0, fldY1MDr70nfgs4tk]. Save the raw result as template.json (once per run). If the result is saved to a file, copy that file.
4. The script is scripts/build_schedule.py in this repository. Never compute dates by hand.
5. Write job.json {"id": job record id, "name": the job's Name, "actual": date or null, "projected": date or null, "target": date or null, "hold": Construction Hold Days or 0} and run: python3 scripts/build_schedule.py plan --template template.json --job job.json --today <today> --out plan.json. It keeps only the Template's construction tasks (Tag 2000+) and Interior Design tasks (1086-1093), and sets the dates by these rules: interior design starts the Monday after today with no predecessor, so it never moves with the permit; Permit Received (2001) sits on the actual / projected / target permit date; construction starts the later of the workday after Permit Received and permit + hold days; everything else follows its predecessor (Mon-Fri workdays).
6. Create the rows with create_records_for_table on tblgujMDrwW0l1cKo using each plan row's "fields", 10 records per call, and collect every new record id with its Tag # into created.json [{"id":..., "tag":...}]. If a create call fails partway, stop for this job, report which tags were created, and leave Add Schedule ticked (do not delete anything).
7. Read the job's budget lines (list_records_for_table on tbllh928KBntp8uFZ with recordIds = the job's Budget Link ids, fieldIds [fld9Zdk3FQTxrM227]) into budget.json [{"id":..., "name": Tag}]. Run: python3 scripts/build_schedule.py links --plan plan.json --created created.json --budget budget.json --job-name "<job Name>" --out updates.json, then apply each batch in updates.json with update_records_for_table on tblgujMDrwW0l1cKo (50 per call). This sets Predecessor Link, Budget Link, Baseline Start, Last Logged Start / Due / Predecessors so the 'Schedule - Keep All Tasks Linked' automation sees no change.
8. Check: number of Schedules rows on the job = plan count; Permit Received is on the anchor date; Job Name > Construction Start (Schedule) and Actual CO Date now show dates (re-read the job; rollups can take a minute). Then update the job: Add Schedule unticked, Schedule Built = today.
9. Never touch any other job's rows or the Template's rows. Never commit or push anything to this repository.

FINISH: a short summary per job - tasks added, design start, Permit Received date and source (actual / projected / target), construction start, CO date, budget lines not matched, or why it wasn't built.
