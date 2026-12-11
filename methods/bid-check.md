# Bid check method

Cornerstake HQ method, used for every builder. Copied 12/11/26 from Lux Builders' method and made builder-neutral.

**Read this first. It overrides anything below that disagrees.**
- BASE is the builder's Airtable base from DISPATCH.md; table and field IDs are the same in every builder base.
- Rules marked "default", and house rules stated without a source, are Cornerstake default standards (methods/default-standards.md). BASE > Builder Standards (tblnoHSLPSKdu6vzo) and the Scope Library win where they cover the same subject. Mark what a default decided "(default std)".
- No person's computer, Zapier, Outlook or Claude project is available in a cloud run: use the Dropbox and Airtable steps in the task file that loaded this method.
- Documents carry the builder's name and look, never another company's. Until a builder's look is set up, use plain black-and-white with the builder's name in the header.


Loaded by tasks/bid_check.md and tasks/scope_requests.md. The task file governs wherever the two differ.

Standing rules added 11/2/26 (details in RULES.md): Hardwood carries floor protection for the hardwood and stairs, and there is no Flooring protection line on new jobs (a hardwood bid with no protection is Revise on an approved scope); Tile Labor protects its own tile; carpet gets no film; Drywall carries patch and repair priced separately (no Patch and Repair line); Finish Carpentry Labor carries hardware install of every type (cabinet pulls and knobs, interior and exterior door hardware, door stops, closet hardware, bath accessories, the builder-supplied mirrors) and there is no Hardware install Labor line on new jobs: a trim bid that leaves out or excludes hardware install is Revise, and one that prices it as a separate add is Review against the Finish Carpentry budget, which now includes the old hardware install amount (only 3076 S Cherry Way, 2055 Evergreen SD and closed jobs still have a separate Hardware install Labor line); Sherwin-Williams or an equal the builder approves; Interior Paint touch-ups are two visits, 25 to 30 hours; one shower niche, primary bath only; fireplace surrounds per the design specs.

## Scope
- Check bids whose Status is In Review or Needs Authorization, never New (a sub's form entry lands as New with no budget line, and the builder may split it across lines before moving it to In Review; the builder's reviewer, 10/25/26). Only jobs that are Bidding or Under Construction (default, 10/28/26), and only when Claude Checked On is empty or Bid File Changed is later than it.
- Never check bids on budget lines with Bid Phase "Do Not Send Email".
- Writes allowed: the three Claude fields on Bid Room records. No email drafts: the sub-facing wording goes in Vendor Feedback, as the task file says. Never send email; never change status, amounts or anything else.

## Airtable (BASE)
- Bid Room tblk6afflqt7BHCcJ: Status fld2x9aqygrh2noNc (New selOfg3UvqQopnWGL, In Review sel2IPqRCxVWTaLOk, Needs Authorization selEnrug3DnvJyK43), budget line fldZbWs8DkW02ZSrE, vendor fldpaq1YR3luQsGWE, contact fldox1naNDm8e1628, vendor email fldTofy4N9TkjveSx, Vendor Bid file fldqBFsjodNv2C6R7, Bid $ fld3L1f28yDbdTvjH, Notes fldZk6guPViiZaSqt, line budget fldDz2n7mJwSeF6kQ, job fldJ7o5RISfY9pw6V, job status fld4Q2QfTcbdgyO4Q, Bid Phase flde0ZrD1HviYvcCM, Scope Status fld6tZUJj5TVFcXST, Claude Bid Check fldZCOBRU41rtBm6V, Claude Bid Notes fldmaLl1eJ2GVuq5W, Claude Checked On fldDvdmDR3BCG2kfb, Bid File Changed fldfBFNl38xA9uB6l.
- the builder's scope for the line: Budgets tbllh928KBntp8uFZ (Exhibit A Job Specifics fldxvpXZ82pNtukyX, Open Items fldAL3nEElF5YFl5Q, Scope Status fldXVlzXXiFrJzrgZ, Scope Library link fld9n0oiifYafvG1Q, Finish Selections fldL8d7WRGTvFWFak) and the Finish Schedule tblo23G67GbSnBfW5 (Qty fldG51NhWftf29XRQ net, Unit fld0jO33IKZkC924N, Order Qty fldhsAz9HIXfzFtMg, Spec fldj1MxYvnTjmPilp).

## Steps
1. List the bids to check (filter above); newest Bid File Changed first (default, 10/27/26); cap about 25 per run.
2. For each, gather the line's Exhibit A content (Scope Library record + job specifics), Finish Schedule rows, budget and the other bids on the line. If Scope Status is not Approved, the Exhibit A is a draft the sub never saw: list draft-only items as "confirm with the sub" instead of faulting the bid.
3. Read the bid file by the routes in tasks/bid_check.md ("Read the bid file"); Zapier and Adobe routes are not available in a cloud run.
4. Verdict:
   - "Claude: Matches": covers the scope and quantities, no exclusions pushing this trade's work back to the builder, products match the Finish Schedule, believable price.
   - "Claude: Review": The builder decides (price more than ~15% from budget without a scope reason, unreadable file, alternates, duplicate or superseded records, line already contracted, builder-side conflicts).
   - "Claude: Revise": the sub must change it (missing required scope, quantities more than ~10% off the plans, wrong product, exclusions/allowances pushing work onto the builder).
5. Notes (plain text, "- " bullets, under ~250 words): first line "<Matches|Review|Revise>: <why>"; sections Price, Covered, Missing or different, Exclusions and allowances, Quantities, Ask the sub; last line "Checked <date> against: <sources>; bid file: <file>". Quote the bid; never invent items or quantities.
6. Write the verdict, notes and Claude Checked On (now) with update_records_for_table.
7. For each Revise, write Vendor Feedback as tasks/bid_check.md says. Never create or send email.
8. Summarize for the builder's reviewer: each bid as job - line - vendor - verdict - reason, drafts created, decisions the builder owes, and anything urgent (e.g. a supplier "order confirmation" that ships unless cancelled).

## Many bids at once
Build one JSON packet per bid (scope, Finish Schedule rows, budget, other bids, file names), fan out to subagents by trade with RULES.md, have them write result files only, then write Airtable and create drafts centrally so nothing is duplicated.