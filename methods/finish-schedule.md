# Finish schedule from the takeoff (method)

Writes every finish for one job into BASE's Finish Schedule: one row per room and item, each with its product, quantity, unit, pattern and source. First built on Lot 13 - Herzon in the Cornerstake Demo Portal (12/29/26). The rule (Ben): **no template lines**. Every row must apply to this job and come from its documents or its takeoff. Job Setup no longer copies Template rows (since 12/29/26).

## Inputs

From the job's Dropbox folder (builder's Dropbox Projects Folder, via `scripts/dbx.py --ns ...`):
- **Takeoff** (required): the newest dated files in `Bids & Proposals/Takeoff/`: `takeoff.json`, `room_schedule.json`, `job_config.json`, plus the internal takeoff PDF. They supply floor SF per room, wall tile and backsplash surfaces, countertops, exterior areas by wall tag, roof, trim, closets, doors, windows and landscaping.
- **Designer spec sheets**, one PDF per category (flooring, wall finish, metal, door hardware, wall slab and tile, slab/countertops, plumbing, appliances, lighting), usually in `Design Specs/`, `Design Specs/Specs/` or `Design/`. Read the tables with pymupdf `page.find_tables()`. It misses some pages, so also read every page's text (`page.get_text()`) and add the rows it missed by hand.
- **Interior design package** (elevations, material boards, cabinet and lighting tags such as CAB-?, STAIN-1, L-1).
- **Plan set** (the Architectural Plans file): window schedule, door schedule, electrical/RCP fixture tags, exterior lighting, wall/floor/roof assemblies sheet (siding, stone, decking, roofing), site/landscape planting legend.

When there are no designer specs yet, still build the job's rows from the plans and takeoff: rooms, floors and areas, tile surfaces, windows (one row), interior doors (one row), patio and exterior doors by type, plumbing fixtures counted from the plans, appliances by space, lighting tag counts. Leave Product blank with Status Not Started, and say in Finish Schedule Notes that the specs were not found.

## Tables (field IDs are the same in every builder base)

**Finish Schedule** `tblo23G67GbSnBfW5`

| Field | ID |
|---|---|
| Selection copy (primary, "Room – Item") | fldMrqYXZqCj7ByhV |
| Group (Exterior / Interior) | fldNRkEWCXC8yH64R |
| Step | fld3lOU0XMM1HEDrg |
| Rooms (single select; typecast adds choices) | fldO3sJMqnFMcybIa |
| Room (link to Rooms) | fldjlFpEZpJVJkn9I |
| Item | fld7HfyUfxf6gx8hH |
| Unit (EA, SF, LF, SY, Box, Gallon, Set, Lot; there is no SQ, so convert roofing squares to SF) | fld0jO33IKZkC924N |
| Product (link) | fldpHzk4f8JDzXE82 |
| Job | fldD3NDZibeVlHr7g |
| Std Budget Lines (multi-select) | fldB2Nfbo8YBOHVij |
| Budget Line (link to the job's Budgets row) | fldcjfj8WRaSFStus |
| Task (link to the job's schedule task) | fld5oNWZ6jR2sDlFE |
| Status (Not Started / Options Sent / Selected / Owner Approved / N/A) | fldLqG6zzOK4Ah3pR |
| Pattern / Layout | fldpyRkbRMxQ8xpzP |
| Qty | fldG51NhWftf29XRQ |
| Notes | fldfGJSI74xKaU2PD |
| Qty Source | fld0XIAbjMvawPUQK |

Renderings fldqs86kexlU21KUb are filled by the Renderings sync automations; rows with no product are skipped.

**Rooms** `tblWcnT6uIPXYR2yX`: Room fldoD0yejNRh3PLMB, Job fldHizd7Dlkxih1MN, Floor fldTLe7TbTi6xvASH, Room Type fldVoBUwLzhjzCEVo, Takeoff Rooms fldcr4hDupjiCOr68, Floor SF fldiKnqM8WddK69qy, Source fldNS30U6tjdtOjdU, Sort fldqwRmwwXGR5VQ9W.

**Schedule** `tblgujMDrwW0l1cKo`: Tag # fldNMKiHxtji0AGRV; the job's tasks are Job Name > Tasks fldqQRL0soJcnfapX. **Budgets** `tbllh928KBntp8uFZ`: Description fldMWbqrQtnveW4zU, Job fld0mVf12vQmQqKUU.

**Product Library** `tblmo7a06uUCr2jeT`: Product fldtxb0XEDrPG0Nvk, Category fldfbxoujEnb54EGB, Color/Finish fldO9skJMI0gRvPkY, Size fldJqSI6xYTEUEwPC, Brand fldsOjOqP5HBUWU19, Model/SKU fldKHKd9Gnr2ITMrt, Unit fldVK3Ae5nrUJKicE, Status fldRdLafldtvIA39k, Notes fldLXsfLwA8mV55XE.

## Steps

1. **Rooms (named off the plans).** The takeoff run already wrote the job's Rooms from its room schedule with `scripts/takeoff/rooms_lib.py`: bathrooms named by floor (`Main Powder`, `2nd Floor Bath 1`, `Basement Bath`), bedrooms grouped, plus the standard rooms (Whole House, Exterior, Outdoor Living, Kitchen, Great Room, Office, Fireplace, Stairs). **Use those rows and never rename them**: renderings and spec sheets match on them. For every other finish space in `room_schedule.json` that needs its own lines (each bedroom, closets, halls, garage, wine room), add a Rooms row named as the plan tags it (`Bedroom 3`, `Hall + Gallery`), with its floor, type, Floor SF and Source `Finish schedule <date> - room_schedule.json`. Add Landscape if the job has landscape lines. Save a `room name -> record id` map; every line links to one room.
2. **Products.** Create one Product Library row per specified product (brand, model/SKU, finish, size, unit, and the spec tag in Notes). Reuse a row that already has the same brand + SKU. For categories with no selection yet, add a generic placeholder (e.g. "Cabinetry - not selected"). Save a `product key -> record id` map.
3. **Lines.** Build every line in a script (`work/finish_lines.py`) so the build can be re-run. Cover each room:
   - **Floors:** one line per room and floor tag, SF from the room schedule, pattern from the flooring spec.
   - **Walls and ceilings:** paint or plaster by tag; garages and detached buildings separately; drywall finish level.
   - **Wall tile and slab:** each surface from the takeoff's wall tile pass (shower walls to the ceiling, accent walls floor to ceiling, backsplashes from counter to ceiling). Put the measurement in Qty Source and the installer (tile vs slab fabricator) in Notes.
   - **Countertops:** each CT tag with its SF, edge and sink detail.
   - **Cabinets:** one line per run per room (LF to be scaled until cabinet drawings exist).
   - **Plumbing:** every spec line, including rough-ins, drains, tanks, seats, push plates, hoses and elbows, with qty per spec. Rough-in items get Std Budget Line "Plumbing"; trim gets "Plumbing Fixtures". Add gas lines (dryer, fire pit: the plumber carries the full run) and hose bibs.
   - **Appliances:** every APP tag with its SKU. Flag spec errors (e.g. a dryer listed with the washer's SKU).
   - **Lighting and electrical:** tag counts by type from the electrical plans, vanity lights by room, fans, exhaust fans, speakers, devices, exterior and landscape lighting.
   - **Glass and mirrors:** shower glass at walk-in showers only (none at tub/shower combos); vanity mirrors.
   - **Interior doors (Ben, 12/30/26): ONE row for the whole job**, "Whole House – Interior Door Style". Never a row per opening type (swing, pocket, pair, bypass, barn) or per floor. Qty = total openings. Qty Source gives the count by opening type with the door marks; sizes, pocket frames and track go in Notes. If the door finish differs by floor, link every product to the same row and say in Notes which goes where. Only an existing Office – Doors row and fire-rated garage doors stay separate; do not count them twice.
   - **Trim and hardware:** levers, pocket pulls, hinges, exterior locksets, base trim, casing. No crown.
   - **Finish carpentry:** closets (2 shelves + 2 rods; pantry and linen get 5 shelves; primary closet system), built-ins, wood ceilings, saunas, wine racks, trellises.
   - **Windows (Ben, 12/30/26): ONE row for the whole job**, "Exterior – Window Type & Color". Never a row per window, per size or per operation (casement, fixed, awning, egress). Qty = total units. Qty Source gives the total SF of opening and the count by operation with its marks, e.g. `A-600: 26 units, 344.5 SF = casement 17 (1B x2, ...), awning 5 (...), fixed 1 (2G)`. Note any assumed sizes. If more than one window product is specified, link every product to the same row and say in Notes which goes where.
   - **Patio doors:** one row per patio door type (2-panel slider, multi-slide, lift-slide, folding), same Qty and Qty Source rules. The front entry door keeps its own row.
   - **Exterior:** entry door, garage doors and openers, siding/stone/concrete by wall tag, roofing by type (SF), gutters, downspouts, soffits, exposed steel.
   - **Outdoor and landscape:** decking, exterior tile, coping, pool finish and equipment, outdoor kitchen, fire pit, trees, shrubs and groundcover by size from the planting legend, mulch, irrigation.

   Set Status to Selected when the spec names a product, otherwise Not Started. Put every assumption in Qty Source or Notes, marked "confirm".

   On every line also set:
   - **Rooms** (single select) to the room's name, and **Room** (link) to its Rooms row.
   - **Task**: the job's design milestone task by Tag #: **1087** (Preliminary Exterior Selections) when Group = Exterior, **1088** (Preliminary Interior Selections) when Group = Interior. Find them among Job Name > Tasks; if the job has no schedule yet, leave Task blank and say so in the notes.
   - **Std Budget Lines** to the builder's budget line names that pay for it, and **Budget Line** to the job's Budgets rows with those Descriptions.
4. **Rows already on the job** (older Job Setup template rows, or an earlier build): never leave template rows alongside job lines, and never create duplicates.
   - Map each existing row to the matching job line and **update it in place** with the job's content.
   - A template row that doesn't apply: set Status = N/A, write `<M/D/YY> finish schedule: N/A. <reason>` in Notes, and clear Product. **Do not delete it**; list it in Finish Schedule Notes for a person.
   - On a re-run, update the rows from the earlier build by Selection copy rather than creating new ones.
   - If an earlier build split windows or interior doors into several rows, move the counts, marks and notes into the one row, set the extra rows to N/A ("combined into <row>") and list them for a person to delete.
   - A job that already had finish rows is only rebuilt when a person set its Finish Schedule Status to Requested. Rows with Status Selected / Owner Approved or a Product keep their product and status: update quantities and sources around them, and list any conflict in Finish Schedule Notes rather than overwrite it.
5. **Write.** Send batches of 50 (the create/update maximum) with typecast on. Order: Rooms, then Products, then updates to existing rows, then new lines.
6. **Check.**
   - Count the job's rows and the status mix.
   - Spot-check quantities against the takeoff: floor SF by room, wall tile, counters, roof SF, and window and door unit counts against the schedules.
   - Confirm room and product links on a sample.

## Report (Finish Schedule Notes, newest entry first)

Write a dated entry that covers:
- the sources used (spec sheet set and date, ID package, plan set, takeoff date and pass);
- row counts by step and status;
- template rows rewritten and set N/A;
- flags to confirm: conflicts between sheets, spec errors, unselected categories, estimated quantities, counts to confirm.

Save `finish_lines.py` and its JSON to the job's `Bids & Proposals/Takeoff/` folder as `<YYYY-MM-DD> Finish schedule - <file>`.
