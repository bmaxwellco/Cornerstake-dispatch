# Material takeoff method

Cornerstake HQ's takeoff method, used for every builder. Copied 12/11/26 from Lux Builders' takeoff method (where it was built and calibrated) and made builder-neutral. Loaded by tasks/takeoff_runs.md.

**Read this first. It overrides anything below that disagrees.**
- **BASE** is the builder's Airtable base from DISPATCH.md. Table and field IDs below are the same in every builder base.
- **Standards.** Every rule below marked "default" is a Cornerstake default standard (see methods/default-standards.md). Before applying one, look in BASE > Builder Standards (tblnoHSLPSKdu6vzo): where the builder has a standard on the same subject, the builder's wins. Wherever a default was applied because the builder has none, say so in the takeoff ("(default std)") and list those defaults in one paragraph in Takeoff Notes, so the builder can confirm or change them.
- **Files.** There is no person's computer and no Zapier in a cloud run. Wherever this file says to stage or commit files through a computer, read `C:\` paths, or upload through Zapier, use the Dropbox and Airtable steps in tasks/takeoff_runs.md instead. Job folders are in the builder's Settings > Dropbox Projects Folder.
- **People.** "Procurement", "the reviewer" and "the builder" mean the people named in BASE > Settings. Never write a person's name from this file into a document.
- **Calibrated drafting styles** below were calibrated on Lux Builders jobs. They apply to any builder whose architect drafts the same way. A style not listed is new: follow the "new architect" rule in tasks/takeoff_runs.md.
- **Documents** carry the builder's name from Settings > Builder Name, never another company's.


Measures a job's quantities straight from its plan PDFs and renders the takeoff template. It was built and checked on 2121 Elderberry (10/23/26), then calibrated for a Revit set on 3011 S Dexter Way (10/24/26) and for Red Horse Architecture's preliminary set on Renegade Lot 3 (10/25/26). The scripts at the bottom reproduce those takeoffs.

## What it produces
- `<address> - Material Takeoff (internal).pdf`: all sections, with a column for what each bid or contract assumed. Numbers that differ are shown in red. **Internal only.** It shows other bidders' prices and quantities.
- `<address> - Material Takeoff (subs).pdf`: the same quantities with every bid, contract and supplier column removed. Only this version goes to subs or into bid requests.
- `work/room_schedule.json` and `takeoff.json`: the data that the Exhibit A scopes draw on.

## Ground rules (defaults)
- Quantities come from the plans, never from the Airtable Estimates tab.
- Which plans: the set that Procurement marked in Plan Set and attached in Architectural Plans.
  - By default the builder bids from the submittal or revision set before permit, so the rough and finish passes use whatever set is marked.
  - When the stamped permit set arrives, a permit check re-measures it and lists what changed.
- What governs: the Finish Schedule governs finishes, and has the final say on tile. The plans govern quantities. The sub verifies. No waste is included.
- Wall tile rule (default, 10/24/26):
  - shower and tub walls are tiled from the pan or tub to the ceiling;
  - accent walls run from the floor to the ceiling;
  - backsplashes run from the countertop (cabinet) to the ceiling.

  Deduct windows; don't deduct mirrors, hoods or fixtures.
- Finish carpentry list (default, 10/24/26): every specialty finish carpentry item called out in the Finish Schedule, paying attention to
  - custom trim walls;
  - the fireplace, including masonry and tile, assumed to run floor to ceiling, and the mantel;
  - built-ins;
  - a closet breakdown covering every closet, mudroom built-ins, laundry when it isn't cabinetry, and the primary closet.

  Review the renderings for details the Finish Schedule leaves out.
- Closet standard (default, 10/24/26):
  - every closet gets 2 shelves and 2 rods, a mix of long and double hang;
  - pantry and linen closets get 5 shelves;
  - the primary closet also gets extra shelving, a drawer built-in and shoe storage as standard.
- No crown molding (default, 10/24/26), even where a rendering shows it.
- Landscaping (default, 10/24/26): add a landscaping section from the job's landscape rendering.
- Always reconcile the floor-finish total to the area sheet. The area sheet is gross, measured to the outside of the walls, so show walls and chases plus stair openings as the difference. Otherwise the gap reads as missing area. On Elderberry, 5,259 SF on A-002 = 4,408 floor finish + 513 walls + 338 stairs.
- Trade responsibilities:
  - Stucco is integrally colored and done by the stucco sub; painters exclude it.
  - Painters paint stair risers.
  - A slab backsplash goes to the countertop company; a tile backsplash goes to the tile installer.
  - Finish carpentry carries cabinet install, hardware install of all types, and built-ins (mudroom, closets).
  - Topsoil respread and fine grade belong to Landscaping (corrected 10/25/26).
  - Default: sod, always the same grass.
  - The plumber always carries the full gas line to a gas fire pit: meter or manifold to the pit, not a stub (default, 10/26/26).
  - Fire pits are bought by the builder on the Firepit line, never in the fireplace scope (default, 10/26/26).
  - The builder buys the hanging mirrors for the powder and primary baths; they never go on Glass and Mirrors (default, 10/26/26).
  - Tub/shower combos get no glass; the homeowner adds a curtain rod later. Shower glass goes only at walk-in showers (default, 10/26/26).
- Fireplace units (default, 10/26/26): a 42" Cosmo in the living room; a 42" Cosmo or 30" Novus in the primary bedroom. When the fireplace bid names one of these, the bid is correct over the plans.
- Insulation (default, 10/26/26): the job's Manual J/D/S governs R-values and assemblies over the architectural plans and energy notes. Take insulation from the Manual J and print every difference from the plans in red (step 6, rough trades).
- A takeoff is a draft until a person reviews it (step 8).

## 1. Gather inputs
Planning desk base: BASE.
- **Job Name** `tblvUqxhBS6JYmRU1`: Name `fldreXXwWHylHOUEA`, Job Status `fldQJB69iG4WhALOC`, Selections Status `fldJO6pZBofjMYzqB`, Architectural Set URL `fldT1jYGYJsKynLX5`, Architectural Plans `fldevwtQU3dG2QoN9`, Project Docs URL `fldypVvhwMwn4E7UQ` (the job's Dropbox documents link; the structural set, truss package, civil plan and Manual J come from the job's Dropbox folders). The Project Document and Structural Plans attachment fields were deleted 11/5/26.
- **Plan Set** `fldghfRHUmMYebLX2`: Submittal Set, Preliminary Plans, Revised Plans - Rerun, or Stamped Plans.
  - Procurement sets it once the right set is in Architectural Plans and the Architectural Set URL is correct.
  - Go by the field, not the file name. Dexter's R1 file says "Stamped and Sealed", but it is marked Submittal Set.
  - Preliminary Plans: run the rough pass here as usual. For early budget numbers (assumed default standard finishes and options, mapped to the job's Estimates lines), use **methods/prelim-budget-takeoff.md**, which runs this kit and then applies the standards.
  - "Revised Plans - Rerun" was added 10/24/26, and no automation uses it yet. If a Requested job has it, re-measure and fill `changes` against the latest takeoff in the Takeoff folder, like a permit check.
- **Takeoff fields on Job Name** (added 10/24/26):
  - Material Takeoff `fldzu1MIHEzIf4VRW`: the internal PDF.
  - Material Takeoff - Subs `fld8vbdT1wZ2cpWwE`: the sub PDF.
  - Takeoff Status `fldfH2dT1Yny3Bk7L`: New / Requested / In Progress / Needs Review / Approved. New means not started and is treated like empty.
  - Takeoff Pass `fldjj4Az2VLOks1ys`: Rough / Finish / Permit Check.
  - Takeoff Notes `fld9kvfrv0OD2xPGH`: notes for the reviewer.
  - Rough Takeoff Date `fldfKRIH0MwnWbzrP`, Finish Takeoff Date `fld5pKlN2wAWknSqe`, Permit Check Date `fldgu9LKOLthADcrz`: the run stamps one when that pass is delivered.
- **Three passes, queued by Airtable automations:**
  1. Rough: the job is in Planning or Bidding, Plan Set is filled, Rough Takeoff Date is empty, and Takeoff Status is empty or New.
  2. Finish: rough is Approved, Selections Status is at Approved to Render or later, and Finish Takeoff Date is empty.
  3. Permit Check: Plan Set = Stamped Plans, the earlier takeoff is Approved, and Permit Check Date is empty.
  4. Estimating jobs (default, 11/12/26): the estimate build no longer measures plans. It puts the plan set on Job Name (Architectural Plans, Architectural Set URL, a copy in the Drawings folder) and sets Takeoff Pass = Rough, Takeoff Status = Requested, then waits. Run these Rough passes like any other (with methods/prelim-budget-takeoff.md for Preliminary/Revised sets) and always save the JSON files to the Takeoff folder: the next estimate build reads `<date> Prelim - prelim_inputs.json`, `takeoff.json`, `room_schedule.json` and `estimate_quantities.json` from there to price the estimate.

  Each sets Takeoff Status = Requested and Takeoff Pass. If two are due at once, one runs now and the other queues as soon as that one is approved.
- **Budgets fields** for the scope step: Scope of Work `fldcZSfvTsWZuq8Ig` (attachment) and Scope Status `fldXVlzXXiFrJzrgZ`. Bid Invites looks up Scope of Work, and the daily bid-request email attaches it.
- **Check the plan set.** Use the file in Architectural Plans (Plan Set says which kind it is), and compare its name with the Architectural Set URL. If they disagree, say so in Takeoff Notes and use the newer one. On Elderberry the attachment was the 3/6 progress set while the URL pointed to the 3/31 stamped set.
- **Also needed:**
  - truss package, civil plan and the HVAC Manual J/D/S (the job's Dropbox `Drawings` folder or its `Airtable projects` / `AirTable project docs` subfolder, sometimes `Letters`). It is named like `MANUALJDS_<address> <date>.pdf`, `manjds_v1_<job>.pdf` or `... Manual JDS.pdf`. Read it with Dropbox `get_file_content`; the text is long, so save it and pull the Component Constructions pages (R-value and area for each wall, ceiling, floor and below-grade wall). Elderberry: `Drawings/Airtable projects Folder/manjds_v1_2129_Elderberry_Rd.pdf` (e3 Power, 3/6/26).
  - the soils letter or report (`<job>/Letters/`, read with Dropbox `get_file_content`). It sets the foundation system, the basement floor type, drains and landscaping limits, so read it for the rough-trade lines. On Renegade Lot 3 (CTL Thompson 6/9/26): drilled friction piers (25 ft minimum in basement areas, 32 ft elsewhere), grade beams over a 6" void, a structurally supported basement floor, a perimeter drain, and xeriscape with no irrigated sod within 5 ft of the foundation.
  - Finish Schedule `tblo23G67GbSnBfW5`
  - Budgets `tbllh928KBntp8uFZ`: Bid Phase `fldQX21J8BGqZZljo`, Notes for Bidding `fld0v53ne6cENBKTJ`
  - Bid Room `tblk6afflqt7BHCcJ`
  - bids and contracts in Dropbox `<job>/Bids & Proposals/`. Read those with Dropbox `get_file_content`; use `run_file_content_extraction` with OCR for scans.
- **Renderings** `tblxXsxX6o4lnlZC2` (Rendering Name `fldwIPjs71cgTDkXr`, Rooms Shown `fldRWB5NppGLLesFM`, Image `fldLZlXwatP4SzYNA`, Source Screenshot (Enviz) `fldLEkgVH4UyiF07C`, Notes `fldN6ponbnmGbXv69`); Finish Schedule rows link to them (Renderings `fldqs86kexlU21KUb`).
  - The workspace can't download Airtable attachments, so take the same files from Dropbox:
    - `<job>/Sales & Marketing/` holds the Enviz screenshots and the polished renders;
    - `<job>/Design Specs/` holds `Mood Board & Design Concepts`, `Specs/MILLWORK SPECS`, `Cabinetry` (the latest cabinet plans and quote; older ones are in `OLD ...`) and `Floor Breaks`.
  - Search Dropbox by the attachment's file name. AI renders made in Airtable may exist only there.
  - Images: stage them with `device_stage_files`, shrink them to about 1,600 px, and look at each one.
- **Vendor bid files:** Bid Room `Vendor Bid` attachments are copied to Dropbox the builder's vendor-bid folder, if one exists (otherwise read the Bid Room attachment), named like the Bid Room's Dropbox File Name. Read them with Dropbox `get_file_content`.
- **Getting the plan PDFs here.** The cloud workspace cannot download Dropbox or Airtable file links (the proxy returns 403), and Dropbox MCP returns text only. Use one of these:
  - files attached to the chat;
  - the builder's Dropbox Projects Folder (see tasks/takeoff_runs.md). Job folder names differ from Airtable names, so match on the street number and street name, a job number in parentheses, or a lot number:
    - "2121 Elderberry(2129)" is `2121 Elderberry Rd (2129)`
    - "3011 S Dexter Way" is `3011 S Dexter Way`
    - "4882 Isabell Lot 2" is `4852 Isabell - Lot#02 4882`
    - "Lot 3 - Renegade" is `Renegade Subdivision - Lot #3`

    Job folders sit directly inside the builder's Dropbox Projects Folder.

    If more than one folder could match, stop and note it.
  - In the job's `Drawings` folder (search subfolders too, e.g. `AirTable docs`, `final set`), find the file with the same name as the Architectural Plans attachment. Dropbox copies sometimes add a CURRENT or OLD prefix: never use an OLD file. Copy it here with `device_stage_files` (up to 400 MB). Also find the structural set, the truss package, the civil set and the Manual J.

  If none of these works, ask for the files.
- **Vector PDFs only.** The plans must be CAD-exported vector PDFs. If they're scans, stop and say so: these scripts can't measure raster images.
- **Calibrated drafting styles** (the `rooms.py` settings for each):
  - **Goerig Design** (Elderberry):
    - AutoCAD with CAD layers, solid 0.7-gray wall poché, solid door-swing arcs.
    - Use the defaults (`--wall-fill 0.7,0.7,0.7`).
  - **G Squared Design** (Dexter, calibrated 10/24/26):
    - Revit export with no CAD layers.
    - Walls are outlined with 1.56 pt cut lines plus 0.82-gray fills.
    - Door swings are dashed.
    - **Plans:** `--wall-stroke 1.56 --wall-fill 0.82,0.82,0.82 --skip-widths 0.24,0.36 --door-leaves --close-gaps-ft 6.5 --close-ft 0.6`.
    - **Roof plan (A-120):** `--wall-stroke 0.72 --solidify-ft 0.3 --skip-widths 0.24,0.36,0.48 --close-ft 0.4 --min-sf 15`.
    - **Revit room tags:** they give the room name, number, floor finish and ceiling height. Run `tags.py` after `rooms.py`. Some tags sit outside their room; match those by door number.
    - **Schedules:** windows and doors are text on A-600.
    - **Areas:** they're on AS-110, and its first-floor figure includes the garage (`area_sheet_includes_garage`).
    - **Not calibrated yet:**
      - the structural set (Hill Structural), whose text is outlined;
      - the exterior hatches;
      - the electrical symbols.
  - **Red Horse Architecture** (Renegade Lot 3 preliminary set, calibrated 10/25/26):
    - PDFium print with no CAD layers, and every page is stored rotated 270 degrees. Make an un-rotated copy first (`page.set_rotation(0)` on each page, saved as `plans0.pdf`) and measure that, so drawings and text share one coordinate space.
    - Scale 3/16" = 1'-0" = **13.5 pt per ft** (site plan 3/32" = 6.75).
    - Walls are thin black faces filled with a diagonal hatch in a 0.25-gray pen; exterior walls also carry a heavy black filled outline. Door swings are solid curves split into two 45-degree pieces in separate drawings, and the two leaves of a double door meet at a cusp.
    - **Plans:** `--wall-hatch 0.25,0.25,0.25 --wall-fill 0,0,0 --wall-face-color 0,0,0 --skip-widths 9 --pt-per-ft 13.5 --close-ft 0.9 --chain-arcs`.
    - Manual closures are still needed at optional dashed walls (den / bedroom 3), bifold closets and pocket-door pockets. Lot 3 upper floor (page 4): `[[[1047,956],[1227,956]],[[1294,838],[1334,838]],[[1288,958],[1366,958]]]`.
    - Room tags are plain words with no numbers, so match rooms by `index`. Each plan carries its level's area label ("1425 SF"); the main-floor label excludes the garage.
    - Unfinished basement areas (mechanical, crawl, slab on grade) and outdoor areas are drawn in single lines. Measure them with `faces.py` and pick the face that holds the label word; add an unfinished room to the schedule with `"unfinished": true`.
    - **Roof:** the upper-floor sheet shows the lower roof planes, and `faces.py` on it gives each plane. Take pitches from the diagonal lines on the elevations (12 x tan of the slope angle). For upper roofs not drawn in plan, use fascia length x slope length from the elevations.
    - **Elevations:** use `elev_rh.py`, not `elevations.py`:
      - stone = short or angled strokes of the 0.5/0.75/0.35 gray pens;
      - siding = those pens' strokes running the elevation's vertical, 1.25 ft or longer;
      - glass = the closed face around each 0.25-gray glass tick.

      A standing-seam roof seen edge-on reads as siding: look at the PNG and drop it with `--drop-siding` boxes. Check unhatched wall areas against the rendered elevations (A-7/A-8 on Lot 3).
    - **Preliminary sets** have no window schedule (count the glass panes on the elevations less the door panels, then group them into mulled units), no sections (assume ceiling heights from the elevations and say so), and no structural, civil or electrical sheets. Door tags are text, but some large sliders are drawn only as graphics: read those off the plan.
    - Level checks on Lot 3: main floor within 1.1% of the area sheet; basement +3.6% and upper +4.9%, probably because the architect excludes the stair opening (flag it rather than force it).
  - **Goerig Design, flattened print** (2515 Wolff New Build, a city "Approved Plans" print of the 1466 S Gaylord set, calibrated 11/12/26):
    - No CAD layers (ocgs 0), so `elevations.py` can't find its layers. Plans still have the 0.7-gray poche: rooms.py defaults work.
    - Manual closures needed on the main floor (entry door, the 18 ft overhead garage door line, patio door, garage-to-mud door) and the upper (12 ft slider, stair window). Wolff page 9: `[[[386,800],[386,908]],[[1711,775],[1711,1150]],[[1716,775],[1716,1150]],[[1348,782],[1415,782]],[[1230,962],[1314,962]]]`; page 10: `[[[437,484],[437,758]],[[360,1008],[360,1128]]]`.
    - **Elevations:** `elev_goerig_flat.py` classifies by pen color: stucco = tiny black filled dots, brick = 0.4-gray stroke hatch, lighter brick (garage wing, receding faces) = 0.8-gray strokes (count as brick), glass = 0.6-gray fills. Black metal flush panels and metal shingles are unhatched: measure by hand or carry. Bands are page y ranges (top elevation about 150-820, bottom 880-1560).
    - Window elevations on A-701 are graphics: read the marks and sizes off a rendered image. Door tags read as `2'-6" x 8'-0"` word triples on the plans.
    - A plan-reuse set's site plan and bound-in soils report belong to the source lot: flag both.
  - **Chalet** (744 Josephine, LPC landmark design set 9/17/26, calibrated 11/12/26):
    - Revit-style, no layers. New walls are 0.5-gray fills, existing (historic) walls 0.75-gray fills; door swings are not arcs.
    - **Plans:** `rooms.py --wall-fill "0.5,0.5,0.5;0.75,0.75,0.75" --skip-widths 0.24` (several fills separated by `;`). Main and basement close with no closures; skip the two basement crawlspaces (one label with two arrows) and the fireplace bump-outs.
    - **Upper half story:** knee walls are thin outlines with no fill, so Bed 01 and the stair hall leak; adding the 0.89/0.92 fills or `--wall-stroke` doesn't fix it. Measure those rooms from the plan dimensions and add them to room_schedule.json as overrides with a note.
    - Window and door schedules are text on L-033 (WINDOW SCHEDULE - LANDMARK: the mark precedes each row; status EXISTING / PROPOSED / REMOVE & REPLACE). Door tags read as `2/6 x 7/0` (CO = cased opening, not a door).
    - Levels from the section tags (T.O. SUBFLOOR / PLATE / BSMT SLAB): existing basement about 7'-2", new basement 9'-1", main 8'-5", garage 11'-3". No area sheet: the main GSF is on the cover sheet.
    - **Not calibrated yet:** elevation hatches (reclaimed brick, paneling) and the roof plan.
- **First job from a new architect = calibration, with a person present.**
  - A scheduled run must not improvise. It measures what it can (schedules, tag counts, building areas), marks the rest "needs calibration", and leaves Takeoff Status at Needs Review with a note.
  - Once a style is calibrated in a live session, record its settings here under the architect's name.

## 2. Set up
Write each script from **Scripts** below into `kit/`, then `mkdir work`. If anything is missing:
`pip install pymupdf shapely opencv-python-headless reportlab pillow numpy scipy scikit-image --break-system-packages`

## 3. Survey the set
`cd kit && python3 inspect_plans.py ../plans.pdf > ../work/survey.txt`

From the survey, record:
- each page's rotation (`page.rotation`). If it isn't 0, save an un-rotated copy (`set_rotation(0)` on every page) and measure that instead, or the text and the drawings won't line up;
- which pages are the floor plans, elevations, roof, sections, window/door schedule, RCP/electrical and foundation;
- the scale: 1/4" = 1'-0" is 18 pt per ft, 1/8" is 9;
- the wall poché fill color. On Elderberry (Goerig Design) it is 0.7 gray. Pick the gray fill on the plan pages that isn't on other sheets. Hatched walls (Red Horse) have no poché: record the hatch pen color instead;
- the layer names (A-WALL, A-DOOR, A-GLAZ, S-CONCRETE, E-...).

## 4. Rooms (one floor-plan page at a time)
`python3 rooms.py ../plans.pdf PAGE --out ../work --wall-fill 0.7,0.7,0.7 [--pt-per-ft 18]`

**Open `work/rooms_pPAGE.png` and look at it.** Every room should be its own colored region, labeled `index: SF`.
- **Two rooms merged** (the leak was through a guardrail, cased opening, door pair or glass wall): add a closing line to `work/closures_pPAGE.json` as `[[[x0,y0],[x1,y1]], ...]` in page points. To convert overlay pixels to page points: `point = overlay_origin + pixel / overlay_scale`; both values are in `rooms_pPAGE.json`. Re-run.
- **A small closet missing:** lower `--close-ft` to 0.6. **Rooms bleeding through window gaps:** raise it to 1.2.
- **Openings:** the overlay outlines every opening the script closed in blue, so leaks and false closures stand out.
- **Hatched walls** (Red Horse): `--wall-hatch RGB` builds the walls from the diagonal hatch strokes in that pen color, and `--wall-face-color RGB` squares the mass up to the wall face lines. `--hatch-max-ft` (longest stroke that counts as hatch, default 1.6) and `--hatch-buffer` (default 1.3 pt) tune it.
- **Door swings split into pieces** (PDFium prints, Red Horse): `--chain-arcs` chains the curve pieces across drawings, joining them only where the curve runs on smoothly. Double-door leaves meet at a cusp, so they stay apart and get bridged hinge to hinge.
- **Revit sets with no poché:**
  - `--wall-stroke W` builds walls from the cut lines.
  - `--door-leaves` closes doorways from the door-leaf lines.
  - `--close-gaps-ft 6.5` closes straight gaps between wall ends.
  - Small regions outside the house (porches, wells) come out as rooms: skip them.
- **Checks:**
  - Each level's outer footprint should land within about 2% of the area sheet; the main floor includes the garage.
  - Spot-check rooms against the Manual J room areas. On Elderberry, kitchen + dining + living + entry came to 1,314 SF vs 1,312.
  - If a second measure disagrees, record the value you use and why (an override in the config).

## 5. Room schedule
Write `work/job_config.json`; the Elderberry example is below.
- `levels`: the page, name and ceiling height for each level, from the building sections (or the Revit room tags). `area_sheet_sf` is the area-sheet figure. Add `area_sheet_includes_garage: true` when that level's area-sheet figure counts the garage.
- `rooms` rules: map the room-tag words on the plan to a room name and a floor finish. Take the finishes from the Finish Schedule; when unsure, add "(confirm)". Each rule can also set:
  - `stair_sf`: stair opening to deduct
  - `vault_span_ft` and `vault_pitch`: from the truss package
  - `garage` and `height_ft` (per-room height, e.g. from a Revit tag)
  - `open_to_below` and `band_ft`
  - `merge_into`, for unlabeled pieces matched by `area` or `index`
  - `skip`
  - `floor_sf` / `ceil_sf` overrides, with a `note`
  - `unfinished`: keeps an unfinished room (e.g. a mechanical room outside the area sheet) in the schedule but out of the finished totals and the area-sheet check
  - `type`: the room type (living, living_closet, primary_bedroom, primary_closet, bedroom, bedroom_closet, bath, powder, toilet, laundry, mud, gym, mech, garage). methods/prelim-budget-takeoff.md assigns standard finishes from it; other passes can leave it out.

Run `python3 schedule.py ../work/job_config.json --work ../work`. Fix every UNMATCHED line before moving on.

## 6. The other sections
- **Windows and doors:**
  - read the schedule sheet text (`page.get_text()`) for marks, sizes and types;
  - count marks on the plans with `layer_measure.py PAGES --text 'regex'`;
  - opening SF = width x height.
- **Exterior:** run `elevations.py ../plans.pdf PAGE --out ../work --split south,east` for each elevation sheet, naming the top and bottom elevations. **Check the PNG.**
  - The defaults are Goerig's hatches: stucco = dot hatch, stone = `-SCRN-60`, siding = long vertical `-LW10-A` lines, glass = 0.6 gray. Another architect will need the layer options changed.
  - Add by hand anything drawn in light line. Report the totals as minimums.
  - Red Horse sets: use `elev_rh.py` (see the calibration in step 1).
- **Wall tile and backsplashes** (default rule above). Measure every tub alcove, shower, accent wall and counter run:
  - **Area:** tiled wall length x height.
  - **Rim and top heights:**
    - tub rim from the tub spec (Sterling Ensemble 60x30 = 16" apron);
    - counters 36";
    - vanity top about 2'-7" (30" cabinet + top).
  - **Ceilings:** use the room's ceiling height, and follow vaults.
  - **Deductions:** take out window openings, using the window schedule.
  - **How to list it:** list each surface with the Finish Schedule product, grouped by installing trade (tile installer, or the countertop company for slab).
  - **Bids:** compare each line with the tile bids. On Elderberry the bids skipped the powder sink wall and vanity wall, and priced 75 SF per tub against a plan figure of 80-89.
- **Finish carpentry** (rule above). One row per item, grouped as follows:
  - **Specialty trim walls:**
    - wall SF less windows and openings, from the room schedule and the window schedule;
    - for box or panel trim, give molding LF and state the panel size assumed.
  - **Fireplace:**
    - surround = chimney face width x floor-to-ceiling height, plus the returns;
    - two-story rooms use the full height;
    - list the mantel and the unit, which sets the framed opening (default standard units above; when the fireplace bid names one, use the bid's unit over the plans).
  - **Built-ins:**
    - cabinets on the cabinet plans: finish carpentry installs them; note any top that is "by others";
    - lockers, benches, shelving and floating shelves are measured from the plans and the renderings.
  - **Closets:**
    - run `casework.py ../plans.pdf PAGE ../work --rooms i,j` on each floor plan;
    - it measures the casework layer (A-FLOR-CASE) inside each room, carried to the wall, with corners counted once;
    - use it for the closet wall length (run LF);
    - apply the default standard rather than the plan notes. Every closet is 2 shelves and 2 rods per LF of run, coat closets included; pantry and linen are 5 shelves per LF. When the plan labels a closet "SHELVES" only, say what it would be as a linen closet;
    - for the primary closet, take a drawer bank, a shoe unit and a 5-shelf tower out of the hanging walls. Assume 3'-0" each unless a closet design gives sizes. Then give 2 shelves and 2 rods on the rest;
    - for other shelving (study, built-in niches), give the run LF and the tier count assumed;
    - total rod LF and shelf LF across all closets. On Elderberry: 87 LF of closet wall = 156 LF rod, 171 LF shelf, plus 1 drawer bank and 1 shoe unit.
  - **In the renderings only:** list items the renderings show that the Finish Schedule lacks (e.g. a wood ceiling band) with "confirm". Never list crown molding.
  - **Bids:** compare with the finish carpentry bid. On Elderberry, H&K's list had no quantities and missed the dining box trim, fireplace surround and mantel, and mudroom lockers. Its "bullnose shelving in secondary closets" read as single shelves, not the 2-shelf, 2-rod standard.
- **Landscaping** from the landscape concept image, which uses the A-101 geometry:
  - **Line it up:** find the lot-corner circles on the site plan and in the image, and fill in `landscape_config.json` (the Elderberry example is in the job's Takeoff folder).
  - **Classes:** sample each legend color into `classes`.
  - **Run** `landscape.py config.json --out ../work` and check `landscape.png`. It gives:
    - lot SF, and the house + patio + porch outline from A-101;
    - SF per legend class, split into pieces;
    - wall runs in LF;
    - symbol counts.
  - **List:** sod (default standard) by lawn, lawn edge LF, planting bands, trees, retaining walls (LF, with heights from civil), fire pit and lighting, plus areas the concept leaves unassigned. A gas fire pit's gas line is the plumber's: list its run under Plumbing in the rough trades.
  - **Compare with civil:** set the concept's area to finish against the civil disturbed area.
  - **Label it:** concept quantities are about +/-5%, and the concept is not a grading plan.
- **Roof:**
  - flat (Revit) roofs: run `rooms.py` on the roof plan with the roof edge lines as walls;
  - roof planes drawn in single lines (Red Horse): `faces.py plans0.pdf PAGE x0,y0,x1,y1 out.png --json faces.json` polygonizes the linework inside the clip; read the numbered faces on the PNG and keep the roof planes;
  - actual area = plan area of each roof plane x sqrt(1 + (pitch/12)^2);
  - squares = actual / 100;
  - list low-slope (EPDM) and metal areas separately;
  - list the truss count and types from the truss package.
- **Rough trades:**
  - Foundation wall LF = S-CONCRETE stroke length / 2, at the wall line width. On Elderberry: `layer_measure.py struct.pdf 3 --layer S-CONCRETE --width 0.72` gives 673 / 2 = about 337 LF. Footings come from S-FTG.
  - Perimeter drain = the lower-level perimeter. Damp-proofing = basement and crawl wall area.
  - Slabs come from the room schedule; the garage is measured inside the walls.
  - Driveway and site areas come from the civil plan. Ground to finish = disturbed area - house - driveway - hardscape.
  - Framing deck = level areas. Roof sheathing = actual roof SF. Siding comes from the elevations.
  - Drywall board = walls + ceilings + garage. The garage gets 5/8" Type X where the plans call it.
  - Insulation comes from the Manual J/D/S, which governs over the architectural plans (default, 10/26/26). List each Manual J assembly with its R-value and area: above-grade walls, garage-to-house walls, attic ceiling, vaulted roof/ceilings, floors over the garage or open air, below-grade walls. Then compare with the energy notes and the roof-plan attic note (vented or unvented) and mark every difference with `!`. Flag for Lux a Manual J value below the energy notes, or a Manual J older than the plan set. With no Manual J on file, use the energy notes and flag "Manual J not on file". On Elderberry the Manual J models a vented attic with R-49 at the ceiling while A-401 calls for an unvented attic.
  - Electrical: count `SD`, `CO` and can tags on the E- and RCP sheets with `--text`.
  - Plumbing fixtures come from the plans. Gas: list every gas appliance. When the site plan, landscape concept or Finish Schedule shows a gas fire pit, add a Plumbing row for the fire pit gas line (LF from the meter to the pit, measured on the site plan); the plumber always carries the full line, so a plumbing bid with only a stub or a BBQ stub gets `!`. On Elderberry, Colorado Plumbing's 3/23/26 proposal has a BBQ stub and no fire pit line.
  - HVAC equipment and ventilation CFM come from the Manual J.
- **Bid comparison (internal only):**
  - Read the bid or contract on file for each line and write what it assumed in the bid column.
  - Prefix a value with `!` when it differs from the plans; it prints red.
  - Checks that paid off on Elderberry:
    - bidders priced floor areas from the area sheet instead of slab or room areas;
    - the garage was taken from the area sheet;
    - plan dates were stale;
    - trusses weren't priced;
    - sheathing was over-ordered;
    - selections differed from the Finish Schedule;
    - two contracts were on file for the same scope.
  - On Dexter, the roofer priced 56 squares of EPDM against about 24 on the plans, and carpet was quoted in SY for fewer rooms than the tags show.

## 7. takeoff.json and the PDFs
Keys (see the Elderberry example below). Every section is optional except `job`, `date` and `basis`:
- `building_areas {title, rows[[level, sheet SF, measured, note]]}`
- `area_reconciliation {title, levels[{name, sheet, label?, include_garage?}], total_label?, note}`: area sheet vs floor finish, worked out from the schedule. Always include it.
- `wall_tile {title, rule, rows[{room, surface, product, measure, measure_sub?, sf, sf_text?, count?, bid, by}], note, note_sub}`: rows are grouped and subtotaled by `by` (the installing trade). `count: false` shows the row without adding it to the subtotal (e.g. a shower floor already in the floor total).
- `finish_carpentry` and `landscaping` `{title, rule, rows[{group, area, item, source, measure, qty, bid, source_sub?, measure_sub?, qty_sub?}], note, note_sub}`: rows print under a heading row for each group; the sub copy drops the bid column.
- `basis_sub` (basis text for the sub copy) and `set_label` (footer, default "stamped plans")
- `finish_totals [{item, plan, bid, notes, notes_sub}]`. `plan` can be any of these, filled from the room schedule:
  - `auto:floor:Hardwood|Carpet|Tile`
  - `auto:floorall:X`, which also counts rooms marked "X (confirm)"
  - `auto:walls`
  - `auto:ceilings`
  - `auto:walltile:<by>`, which totals the wall_tile rows for one trade
- `rooms {title, note}`: rows come from room_schedule.json.
- `windows {title, rows[[marks, size, type, count, sf]], subtotal_label, note, note_sub}`
- `doors {rows[[marks, size, type, count, sf, supplier]]}`
- `exterior {title, rows[[elev, stucco, stone, siding, glass]], total, note}`
- `roof {title, rows[[roof, plan SF, actual SF, notes]], note}`
- `rough {title, rows[[trade, item, plan qty, contract/bid, source sheet]], note, note_sub}`
- `changes {title, rows[[item, earlier set, stamped set, change, bid lines affected]], note}`: permit check only. It prints first; the sub version drops the last column.
- Relabel when a set has no schedules: `finish_totals_title` and `finish_totals_note`, `building_areas.note`, `windows.header` (five column names), `doors.title`, `exterior.header`.
- `interior_doors {title, rows[[level, tag, size, type, count]], note}`: interior doors counted from the plan tags.
- Prelim budget pass (methods/prelim-budget-takeoff.md fills these): `casework` and `fixtures` (same shape as `finish_carpentry`), `options {title, rows[[option, change from the standard]]}`, and `estimate_lines {title, rows[[category, line, unit, prelim qty, current qty, basis]], note}`, which prints in the internal copy only.
- Rooms with kind `unfinished` print in the room schedule but stay out of the finished totals.
- `method [..]`

`note_sub` / `notes_sub` replace text in the sub version. Use them wherever a note names a bidder, a price or a supplier.

Run:
```
python3 takeoff_pdf.py ../work/takeoff.json ../work/room_schedule.json "../work/<address> - Material Takeoff (internal).pdf"
python3 takeoff_pdf.py ../work/takeoff.json ../work/room_schedule.json "../work/<address> - Material Takeoff (subs).pdf" --audience sub
```
Then render every page to PNG (`pymupdf get_pixmap`) and look at it for orphaned rows and wrapping. In the text of the sub PDF (`pdftotext`), grep for bidder names and `$`; there must be no hits.

## 8. Review gate
- Show the user the overlays, the UNMATCHED and override list, the level checks and the red items. The takeoff stays "Needs Review" until a person approves it.
- **Rough pass** (Takeoff Pass = Rough): building areas with the area reconciliation, room schedule, windows/doors, exterior, roof and rough-trade quantities. Mark the finish totals "preliminary - Finish Schedule not approved".
- **Finish pass** (Takeoff Pass = Finish): re-check finishes against the approved Finish Schedule and complete the finish totals, including wall tile and backsplashes, the finish carpentry section and (when there's a landscape concept) the landscaping section. Reuse the rough pass's `job_config.json` / `takeoff.json` from the job's Dropbox `Bids & Proposals/Takeoff/` folder; otherwise rebuild them.
- **Permit check** (Takeoff Pass = Permit Check):
  1. Re-measure the stamped set with the earlier job_config, adjusting it for changed rooms.
  2. Compare every quantity with the earlier takeoff.json and fill `changes`: area changes of 2% or more, every count change, and any spec or product change on the sheets.
  3. Mark with `!` each change that needs a revised bid, and name the bid lines (Budgets Description) it affects.
  4. Re-issue both PDFs as the stamped-set takeoff.
- **Rough pass run when Plan Set = Stamped Plans:** stamp Permit Check Date too; there's nothing to compare.

## 9. Deliver
Send both PDFs to the user when someone is in the chat.

**Airtable attachments: a Dropbox temporary link (preferred).** Tested 10/24/26 on Elderberry rev. 2.
1. Commit the PDFs to the job's Takeoff folder (see the Dropbox copy below), then find them with Dropbox `search` (filename_only) to get their `id:`.
2. Call Dropbox `download_link` with both ids and `expiration_in_sec` 900. The links are single-use, expire on their own, and are never shared.
3. Write each field with Airtable `update_records_for_table`: `[{"url": "<download_url>", "filename": "<address> - Material Takeoff (internal).pdf"}]`. This **replaces** what the field held. Don't open the link yourself first, or it gets used up.
4. Wait about 20 seconds, then read the record. The size must equal the Dropbox size and a thumbnail must appear. If not, get a new link and write again.

**Fallback: Zapier's Airtable API request** (base64; heavy, since every character goes through the tool call). The workspace can't reach Airtable directly, but Zapier's authenticated request can.
1. Shrink each PDF: `qpdf --stream-data=compress --object-streams=generate in.pdf out.pdf`. Typically about 15 KB; it must stay under 5 MB.
2. Run `base64 -w0 out.pdf`.
3. Call `execute_zapier_write_action` with:
   - `selected_api` "AirtableCLIAPI", `action` "_zap_raw_request", `tool_name` "airtable_make_api_mutating_request";
   - params `url` = `https://content.airtable.com/v0/<BASE>/{recordId}/{fieldId}/uploadAttachment`, `method` "POST", `headers` {"Content-Type":"application/json"}, `fail_on_errors` "false";
   - `body` = `{"contentType":"application/pdf","filename":"<address> - Material Takeoff (internal).pdf","file":"<base64>"}`.

   Copy the base64 exactly.
4. Check that the size in the response equals the file size. Then read the record: an Airtable thumbnail means the PDF opened.
5. Uploading **adds** a file. To replace last pass's PDF, first set the field to the attachments you want to keep (an Airtable update with `[{"id":"att..."}]`, or `[]` to clear it).

**Either way, then** set Takeoff Status = Needs Review, stamp the pass's date field (Rough / Finish / Permit Check), and write Takeoff Notes, newest revision first:
- which plan set was used (file name and date);
- which pass it was;
- overrides and why;
- UNMATCHED rooms or calibration problems;
- a one-paragraph list of the red items.

**Dropbox copy:** write both PDFs plus `job_config.json`, `takeoff.json`, `room_schedule.json` (and `casework_pN.json` / `landscape_config.json` when used) to `<job folder>/Bids & Proposals/Takeoff/` with `device_commit_files`; they sync to Dropbox. Name them with the pass and date, e.g. `2026-10-24 Rough - job_config.json`, so later passes can compare.

**Rooms → Finish Schedule and Renderings (default, 11/24/26).** After the Dropbox copy, write the job's rooms to Airtable so its finish schedule and renderings are built from this takeoff:
1. Use `scripts/takeoff/rooms_lib.py` in this repository and run `build_rooms(room_schedule_rows, job_name, src)` (src = `Takeoff <date> <pass> - room_schedule.json`). It names bathrooms by floor (`Main Powder`, `2nd Floor Bath 1`, `Basement Bath`; a number only when a floor has more than one) and adds the standard rooms. Floors: Basement, Main, 2nd Floor, 3rd Floor.
2. Rooms table `tblWcnT6uIPXYR2yX`: Name `fldoD0yejNRh3PLMB`, Job `fldHizd7Dlkxih1MN`, Floor `fldTLe7TbTi6xvASH`, Type `fldVoBUwLzhjzCEVo`, Takeoff Rooms `fldcr4hDupjiCOr68`, SF `fldiKnqM8WddK69qy`, Source `fldNS30U6tjdtOjdU`, Sort `fldqwRmwwXGR5VQ9W`. Keep rooms the job already has (match by Name, e.g. the standard Kitchen / Office that Job Setup made), fill their Takeoff Rooms / SF / Source, and create the rest.
3. Tick **Run Job Setup** on Job Name (`fldcFLVyZgduAOFcI`). The Job Setup automation adds each new room's renderings. Since 12/29/26 it no longer copies Template finish rows. It sets **Finish Schedule Status** = Requested (if blank), and the finish schedule is built by the `finish` task (tasks/finish_schedules.md, methods/finish-schedule.md) once this takeoff is at Needs Review. It never deletes.
4. If the job's Finish Schedule Status is already Needs Review or Approved (built earlier), fill blank Qty on its Finish Schedule rows (floor tile, shower and accent wall tile, backsplash, hardwood, LVP, carpet in SY, rubber gym floor) with Qty Source `Takeoff <date> <pass>`. Match takeoff room names exactly first, then by the name with parentheses dropped, so `Shared bath (lower)` and `(upper)` don't both count toward one room. A newer takeoff pass on a built schedule: change no quantities silently; list the differences at the top of Finish Schedule Notes for the reviewer.

Skip this for the Under Construction jobs set up the old way (no Rooms rows) unless the reviewer asks.

## Scheduled run (weekday mornings)
1. Find Job Name records with Takeoff Status = Requested. If there are none, stop quietly.
2. For each job:
   1. Set Takeoff Status to In Progress.
   2. Get the plans (step 1). If the Architectural Plans file isn't in the job's Dropbox Drawings folder, or Plan Set is empty, set the status back to Requested, write what's missing in Takeoff Notes, and move on to the next job.
   3. Run steps 2-7 for the pass in Takeoff Pass, then deliver (step 9).
3. **New architect or drafting style:** if the wall fill or hatch layers don't match, or many rooms come back UNMATCHED, measure what is solid. List the rest in Takeoff Notes as "not measured - needs calibration". Never guess quantities.
4. Never send anything to subs, and never mark a takeoff Approved: approval is a person's call.
5. End with a short summary: jobs run, jobs waiting for plans, and the top red items.

## Elderberry config (excerpt)
```json
{"job": "2121 Elderberry Rd (2129)",
 "levels": [{"page": 8, "name": "Lower", "height_ft": 9.9, "area_sheet_sf": 1654},
            {"page": 9, "name": "Main", "height_ft": 10.1, "area_sheet_sf": 1845},
            {"page": 10, "name": "Upper", "height_ft": 9.1, "area_sheet_sf": 1760}],
 "rooms": [
  {"page": 8, "match": "FAMILY", "name": "Family room + stair hall *", "finish": "Carpet", "stair_sf": 111},
  {"page": 8, "match": "CRAWLSPACE", "skip": true},
  {"page": 9, "match": "SLOPED CONCRETE", "name": "Garage (both bays)", "finish": "Concrete", "garage": true, "height_ft": 11.1},
  {"page": 9, "match": "DOOR OVERHEAD", "merge_into": "Garage (both bays)"},
  {"page": 9, "match": "GAS FIREPLACE", "name": "Living + entry + stair hall *", "finish": "Hardwood", "stair_sf": 111, "ceil_sf": 365, "note": "two-story part of the ceiling is in Open to below"},
  {"page": 9, "match": "STUDY", "name": "Study", "finish": "Hardwood", "floor_sf": 215, "ceil_sf": 215, "note": "209 measured, 221 by second check; 215 used"},
  {"page": 9, "area": 25.7, "merge_into": "Study"},
  {"page": 10, "match": "MASTER BEDROOM", "name": "Primary bedroom (vaulted)", "finish": "Hardwood", "vault_span_ft": 16.0, "vault_pitch": 6},
  {"page": 10, "match": "OPEN TO BELOW", "name": "Open to below (two-story living room walls and ceiling)", "finish": "-", "open_to_below": true, "band_ft": 1.05},
  {"page": 10, "area": 17.9, "name": "Primary toilet room", "finish": "Tile"}]}
```
Elderberry closures: page 9 `[[[1350,1187],[1449,1187]],[[1449,1150],[1449,1192]],[[1153,1153],[1253,1153]],[[1178,1300],[1224,1300]]]` (study doors, jamb, coat closet, pantry); page 10 `[[[1111.8,821],[1111.8,1153]]]` (guardrail at the open-to-below).

## Scripts

### kit/pdfparse.py
```python
"""Minimal PDF content-stream parser: returns segments/fills per optional-content layer, incl. zero-length dots.
Coordinates returned in PyMuPDF page space (y down)."""
import pymupdf as fitz, re
def mul(a,b):
    return [a[0]*b[0]+a[1]*b[2], a[0]*b[1]+a[1]*b[3], a[2]*b[0]+a[3]*b[2], a[2]*b[1]+a[3]*b[3], a[4]*b[0]+a[5]*b[2]+b[4], a[4]*b[1]+a[5]*b[3]+b[5]]
TOK=re.compile(rb'\[[^\]]*\]|/[^\s/\[\]()<>]+|\((?:\\.|[^\\)])*\)|<<|>>|<[0-9A-Fa-f\s]*>|[^\s/\[\]()<>]+')
def parse(doc,pno):
    p=doc[pno]; H=p.mediabox.height
    ocgs=doc.get_ocgs()
    res=doc.xref_get_key(p.xref,'Resources')[1]
    props={k:ocgs.get(int(v),{}).get('name','?') for k,v in re.findall(r'/(oc\d+) (\d+) 0 R',res)}
    c=p.read_contents()
    ctm=[1,0,0,1,0,0]; stack=[]; layer=[None]; lstack=[]
    path=[]; cur=None; start=None; ops=[]
    out=[]  # dicts: layer, kind('S','f','B'), subpaths (list of point lists), width, stroke rgb, fill rgb
    lw=1.0; RG=(0,0,0); rg=(0,0,0)
    def T(x,y):
        X=ctm[0]*x+ctm[2]*y+ctm[4]; Y=ctm[1]*x+ctm[3]*y+ctm[5]; return (X,H-Y)
    sub=[]
    args=[]
    for t in TOK.findall(c):
        try:
            v=float(t); args.append(v); continue
        except ValueError: pass
        op=t.decode('latin1')
        if op.startswith('/') or op.startswith('[') or op.startswith('('):
            args.append(op); continue
        if op=='cm': ctm=mul(args[-6:],ctm)
        elif op=='q': stack.append((ctm[:],lw,RG,rg))
        elif op=='Q': ctm,lw,RG,rg=stack.pop()
        elif op=='w': lw=args[-1]
        elif op=='RG': RG=tuple(args[-3:])
        elif op=='rg': rg=tuple(args[-3:])
        elif op=='G': RG=(args[-1],)*3
        elif op=='g': rg=(args[-1],)*3
        elif op=='BDC':
            nm=[a for a in args if isinstance(a,str)]
            lstack.append(layer[0]); layer[0]=props.get(nm[-1][1:],nm[-1]) if nm else None
        elif op=='BMC': lstack.append(layer[0])
        elif op=='EMC': layer[0]=lstack.pop() if lstack else None
        elif op=='m':
            if sub: path.append(sub)
            sub=[T(args[-2],args[-1])]
        elif op=='l': sub.append(T(args[-2],args[-1]))
        elif op=='c': sub.append(T(args[-2],args[-1]))  # endpoint only (approx)
        elif op in ('v','y'): sub.append(T(args[-2],args[-1]))
        elif op=='re':
            x,y,w,h=args[-4:]
            if sub: path.append(sub)
            path.append([T(x,y),T(x+w,y),T(x+w,y+h),T(x,y+h),T(x,y)]); sub=[]
        elif op=='h':
            if sub: sub.append(sub[0])
        elif op in ('S','s','f','F','f*','B','B*','b','b*','n'):
            if sub: path.append(sub); sub=[]
            if op!='n' and path:
                sc=abs(ctm[0])**0.5*abs(ctm[3])**0.5 if ctm[0] and ctm[3] else (abs(ctm[1]*ctm[2]))**0.5
                out.append(dict(layer=layer[0],kind=op,paths=path,w=lw*sc,RG=RG,rg=rg))
            path=[]
        elif op in ('W','W*'): pass
        args=[]
    return out
if __name__=='__main__':
    import sys, collections
    d=fitz.open(sys.argv[1]); pg=int(sys.argv[2])
    c=collections.Counter((o['layer'],o['kind']) for o in parse(d,pg-1))
    for k,v in c.most_common(40): print(v,k)
```

### kit/inspect_plans.py
```python
"""Survey a plan set before measuring: sheet number/title per page, scale notes, CAD layers,
and the fill colors / stroke widths that the room and elevation scripts need to be told about.
Usage: python3 inspect_plans.py plans.pdf [--pages 8,9,10] > survey.txt"""
import sys, re, collections, argparse
import pymupdf as fitz

ap = argparse.ArgumentParser()
ap.add_argument('pdf')
ap.add_argument('--pages', default='')
a = ap.parse_args()
d = fitz.open(a.pdf)
pages = [int(x) for x in a.pages.split(',') if x] or range(1, len(d) + 1)
SHEET = re.compile(r'^[A-Z]{1,2}-?\d{1,3}(\.\d+)?[A-Z]?$')
print(f'{a.pdf}: {len(d)} pages; layers: {len(d.get_ocgs())}')
for pg in pages:
    p = d[pg - 1]
    words = p.get_text('words')
    W, H = p.rect.width, p.rect.height
    # sheet number: right-most / bottom-most token that looks like A-201
    cands = [w for w in words if SHEET.match(w[4]) and w[0] > W * 0.75 and w[1] > H * 0.6]
    sheet = max(cands, key=lambda w: (w[3] - w[1]), default=None)
    txt = p.get_text()
    scales = sorted(set(re.findall(r'\d+/\d+"\s*=\s*1\'-0"', txt)))
    titles = [l.strip() for l in txt.splitlines() if re.search(r'PLAN|ELEVATION|SECTION|SCHEDULE|ROOF|FOUNDATION|FRAMING|SITE', l)
              and len(l.strip()) < 40][:4]
    print(f'\n== page {pg}  sheet {sheet[4] if sheet else "?"}  size {W:.0f}x{H:.0f}pt  scales {scales}  titles {titles}')
    fills = collections.Counter(); widths = collections.Counter()
    for x in p.get_drawings():
        if x.get('fill'):
            fills[tuple(round(v, 2) for v in x['fill'])] += len(x['items'])
        if x['type'] in ('s', 'fs') and x.get('width') is not None:
            widths[round(x['width'], 2)] += len(x['items'])
    print('  top fills (rgb: path items):', fills.most_common(6))
    print('  top stroke widths (pt: items):', widths.most_common(8))
    try:
        from pdfparse import parse
        lay = collections.Counter(o['layer'] for o in parse(d, pg - 1))
        print('  layers (paths):', lay.most_common(18))
    except Exception as e:  # noqa
        print('  layer parse failed:', e)
```

### kit/rooms.py
```python
"""Find the rooms on one floor-plan sheet from the CAD vector walls.
Usage: python3 rooms.py plans.pdf PAGE --out work [--wall-fill 0.7,0.7,0.7] [--skip-widths 0.72,0.3,0.24]
                        [--close-ft 0.9] [--pt-per-ft 18] [--closures work/closures_pPAGE.json]
Writes work/rooms_pPAGE.json (one row per room, top-to-bottom), work/rooms_pPAGE.pkl and
work/rooms_pPAGE.png (overlay with room numbers) for review.
How it works: solid wall poché (one fill color) -> bridge openings (window/slider lines that run
between wall stubs, door swing arcs hinge->strike, plus manual closure lines) -> morphological
close -> holes in the wall mass are rooms, named from the room-tag words inside each one.
Revit sets with no poché: --wall-stroke 1.56 [--wall-fill 0.82,0.82,0.82] --door-leaves --close-gaps-ft 6.5 --close-ft 0.6
(walls from the heavy cut lines; doorways closed from door leaves and straight gaps between wall ends).
Red Horse sets (diagonal-hatched walls, PDFium print): --wall-hatch 0.25,0.25,0.25 --wall-fill 0,0,0 --pt-per-ft 13.5
(walls from the diagonal hatch strokes, plus the heavy black exterior outline fills)."""
import argparse, json, math, os, pickle
from collections import defaultdict
import pymupdf as fitz
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union

ap = argparse.ArgumentParser()
ap.add_argument('pdf'); ap.add_argument('page', type=int)
ap.add_argument('--out', default='work')
ap.add_argument('--wall-fill', default='0.7,0.7,0.7', help='rgb of the wall poche fill (see inspect_plans); several fills separated by ; (Chalet: 0.5,0.5,0.5;0.75,0.75,0.75)')
ap.add_argument('--skip-widths', default='0.72,0.3,0.24', help='stroke widths that are dims/notes/hatch, not walls or glass')
ap.add_argument('--close-ft', type=float, default=0.9)
ap.add_argument('--pt-per-ft', type=float, default=18.0, help='18 at 1/4"=1\'-0" on a 72-dpi PDF')
ap.add_argument('--stub-ft', type=float, default=1.0)
ap.add_argument('--closures', default=None, help='JSON [[[x0,y0],[x1,y1]],...] in page points')
ap.add_argument('--min-sf', type=float, default=4.0)
ap.add_argument('--wall-stroke', default=None, help='Revit-style sets with no poche: stroke width(s) of the wall cut lines, e.g. 1.56')
ap.add_argument('--solidify-ft', type=float, default=0.6, help='with --wall-stroke: fill between wall faces up to 2x this apart')
ap.add_argument('--close-gaps-ft', type=float, default=0, help='close straight doorway gaps up to this long between wall ends (0 = off; 6.5 for Revit sets)')
ap.add_argument('--max-wall-ft', type=float, default=1.3, help='with --close-gaps-ft: a closed gap may be no thicker than this')
ap.add_argument('--gap-stub-ft', type=float, default=1.0, help='with --close-gaps-ft: one side of the gap must be a wall running this far along the gap line')
ap.add_argument('--door-leaves', action='store_true', help='close doorways from the door-leaf lines (for sets whose swings are dashed)')
ap.add_argument('--leaf-probe-pt', type=float, default=4.0, help='with --door-leaves: how far into the wall band to test the opening')
ap.add_argument('--wall-hatch', default=None, help='hatched walls (Red Horse): stroke rgb of the diagonal wall hatch, e.g. 0.25,0.25,0.25')
ap.add_argument('--hatch-max-ft', type=float, default=1.6, help='with --wall-hatch: longest diagonal stroke that counts as hatch')
ap.add_argument('--hatch-buffer', type=float, default=1.3, help='with --wall-hatch: pt each hatch stroke is thickened before union')
ap.add_argument('--wall-face-color', default=None, help='with --wall-hatch: rgb of the wall face lines; faces that touch hatch are added to the wall mass')
ap.add_argument('--chain-arcs', action='store_true', help='chain door-swing curve pieces across drawings (PDFium prints, Red Horse)')
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
FT = a.pt_per_ft
fillcs = [tuple(round(float(v), 2) for v in s.split(',')) for s in a.wall_fill.split(';')]; fillc = fillcs[0]
skipw = {round(float(v), 2) for v in a.skip_widths.split(',') if v}
d = fitz.open(a.pdf); p = d[a.page - 1]
drawings = p.get_drawings()

# 1. wall mass from the poché fill: chain 'l' items into closed sub-polygons
polys = []
for x in drawings:
    if not x.get('fill') or tuple(round(v, 2) for v in x['fill']) not in fillcs:
        continue
    cur = []
    def flush():
        if len(cur) >= 3:
            g = Polygon([(q.x, q.y) for q in cur]).buffer(0)
            if g.area > 0.01: polys.append(g.buffer(0.05, join_style=2))
    for it in x['items']:
        if it[0] == 'l':
            if cur and abs(cur[-1].x - it[1].x) < 0.01 and abs(cur[-1].y - it[1].y) < 0.01:
                cur.append(it[2])
            else:
                flush(); cur = [it[1], it[2]]
        elif it[0] == 're':
            flush(); cur = []; r = it[1]; polys.append(box(r.x0, r.y0, r.x1, r.y1))
        elif it[0] == 'qu':
            flush(); cur = []; q = it[1]; polys.append(Polygon([(q.ul.x, q.ul.y), (q.ur.x, q.ur.y), (q.lr.x, q.lr.y), (q.ll.x, q.ll.y)]).buffer(0))
    flush()
if a.wall_hatch:    # Red Horse-style sets: walls are outlined in thin lines and filled with a diagonal hatch in a gray stroke
    hc = tuple(round(float(v), 2) for v in a.wall_hatch.split(','))
    hl = []
    for x in drawings:
        if x['type'] not in ('s', 'fs') or tuple(round(v, 2) for v in (x.get('color') or ())) != hc: continue
        for it in x['items']:
            if it[0] != 'l': continue
            dx, dy = it[2].x - it[1].x, it[2].y - it[1].y; L = math.hypot(dx, dy)
            if L < 0.3 or L > a.hatch_max_ft * FT: continue
            if abs(dx) < 0.15 * L or abs(dy) < 0.15 * L: continue      # axis-aligned strokes are not hatch
            hl.append(LineString([(it[1].x, it[1].y), (it[2].x, it[2].y)]))
    hm = unary_union([g.buffer(a.hatch_buffer, cap_style=2) for g in hl])
    hm = hm.buffer(1.0, join_style=2).buffer(-1.0, join_style=2)
    if a.wall_face_color:   # square up the mass to the face lines that bound the hatch
        fc = tuple(round(float(v), 2) for v in a.wall_face_color.split(','))
        near = hm.buffer(2.0); faces = []
        for x in drawings:
            if x['type'] != 's' or tuple(round(v, 2) for v in (x.get('color') or ())) != fc: continue
            for it in x['items']:
                if it[0] == 'l':
                    s = LineString([(it[1].x, it[1].y), (it[2].x, it[2].y)])
                    if s.length > 0.5 and s.intersection(near).length > 0.8 * s.length: faces.append(s.buffer(0.4, cap_style=2))
        hm = unary_union([hm] + faces)
    polys.append(hm)
    print(f'hatch strokes {len(hl)}')
if a.wall_stroke:   # Revit-style sets: walls are outlined by heavy cut lines (no poché) -> solidify between the two faces
    ws = {round(float(v), 2) for v in a.wall_stroke.split(',')}
    lines = []
    for x in drawings:
        if x['type'] not in ('s', 'fs') or round(x.get('width') or 0, 2) not in ws: continue
        for it in x['items']:
            if it[0] == 'l': lines.append(LineString([(it[1].x, it[1].y), (it[2].x, it[2].y)]))
            elif it[0] == 're': lines.append(box(*it[1]).exterior)
            elif it[0] == 'c': lines.append(LineString([(it[1].x, it[1].y), (it[4].x, it[4].y)]))
    r = a.solidify_ft * FT
    faces = unary_union([g.buffer(1.0, cap_style=2) for g in lines])
    polys = polys + [unary_union([faces] + polys).buffer(r, join_style=2, mitre_limit=10).buffer(-r, join_style=2, mitre_limit=10)]   # plus any --wall-fill poche
walls = unary_union(polys); walls0 = walls
if walls.is_empty:
    raise SystemExit(f'no fill {fillc} on page {a.page}; run inspect_plans.py and pass --wall-fill (or --wall-stroke)')

# 2. collinear stroke runs (glass lines, sliders, overhead doors) that span a gap between wall stubs
H = defaultdict(list); V = defaultdict(list); other = []
for x in drawings:
    if x['type'] != 's': continue
    if round(x.get('width') or 0, 2) in skipw: continue
    for it in x['items']:
        if it[0] != 'l': continue
        p0, p1 = it[1], it[2]
        if abs(p0.y - p1.y) < 0.3: H[round(p0.y * 2) / 2].append((min(p0.x, p1.x), max(p0.x, p1.x)))
        elif abs(p0.x - p1.x) < 0.3: V[round(p0.x * 2) / 2].append((min(p0.y, p1.y), max(p0.y, p1.y)))
        else: other.append(((p0.x, p0.y), (p1.x, p1.y)))
def merge(iv, tol):
    out = []
    for s0, s1 in sorted(iv):
        if out and s0 <= out[-1][1] + tol: out[-1][1] = max(out[-1][1], s1)
        else: out.append([s0, s1])
    return out
segs = [((s0, y), (s1, y)) for y, iv in H.items() for s0, s1 in merge(iv, 0.75 * FT)]
segs += [((xx, s0), (xx, s1)) for xx, iv in V.items() for s0, s1 in merge(iv, 0.75 * FT)]
segs += other
bridges = []; st = a.stub_ft * FT
for p0, p1 in segs:
    L = math.dist(p0, p1)
    if L < FT: continue
    ux, uy = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L
    gaps = LineString([p0, p1]).difference(walls); gl = []
    for g in getattr(gaps, 'geoms', [gaps]):
        if g.is_empty or g.length < 0.3 * FT: continue
        c = list(g.coords); g0, g1 = c[0], c[-1]
        if (g1[0] - g0[0]) * ux + (g1[1] - g0[1]) * uy < 0: g0, g1 = g1, g0
        gl.append([(g0[0] - p0[0]) * ux + (g0[1] - p0[1]) * uy, (g1[0] - p0[0]) * ux + (g1[1] - p0[1]) * uy])
    mg = []
    for t0, t1 in sorted(gl):
        if mg and t0 - mg[-1][1] < 1.5 * FT: mg[-1][1] = t1
        else: mg.append([t0, t1])
    for t0, t1 in mg:
        if not (FT <= t1 - t0 <= 24 * FT): continue
        g0 = (p0[0] + ux * t0, p0[1] + uy * t0); g1 = (p0[0] + ux * t1, p0[1] + uy * t1)
        s1 = LineString([g0, (g0[0] - ux * st, g0[1] - uy * st)]); s2 = LineString([g1, (g1[0] + ux * st, g1[1] + uy * st)])
        if s1.intersection(walls).length >= 0.6 * st and s2.intersection(walls).length >= 0.6 * st:
            bridges.append(LineString([g0, g1]).buffer(1.0, cap_style=2))

# 3. door swings: bridge from the arc centre (hinge) to the strike-side jamb
wallsB = walls.buffer(2.0); nd = 0
def stub_in(p0, ux, uy, L):
    return LineString([p0, (p0[0] + ux * L, p0[1] + uy * L)]).intersection(wallsB).length / L
def arc_chains():
    """Chain bezier pieces into arcs. Within one drawing (CAD exports), and across drawings when --chain-arcs is set
    (PDFium prints like Red Horse split each door swing into separate 45-degree pieces)."""
    if not a.chain_arcs:
        for x in drawings:
            cs = [it for it in x['items'] if it[0] == 'c']
            chains, cur = [], []
            for it in cs:
                if cur and (abs(cur[-1][4].x - it[1].x) > 0.5 or abs(cur[-1][4].y - it[1].y) > 0.5): chains.append(cur); cur = []
                cur.append(it)
            if cur: chains.append(cur)
            for ch in chains:
                yield (ch[0][1].x, ch[0][1].y), (ch[-1][4].x, ch[-1][4].y), [(it[2].x, it[2].y) for it in ch] + [(it[3].x, it[3].y) for it in ch]
        return
    pieces = [it for x in drawings if x['type'] == 's' for it in x['items'] if it[0] == 'c']
    key = lambda q: (round(q.x * 2) / 2, round(q.y * 2) / 2)
    ends = defaultdict(list)
    for k, it in enumerate(pieces): ends[key(it[1])].append(k); ends[key(it[4])].append(k)
    par = list(range(len(pieces)))
    def find(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    def tan(k, E):   # unit vector from endpoint E toward the piece's own control point there
        it = pieces[k]; c = it[2] if key(it[1]) == E else it[3]
        P = it[1] if key(it[1]) == E else it[4]; v = (c.x - P.x, c.y - P.y); n = math.hypot(*v) or 1
        return (v[0] / n, v[1] / n)
    for E, ks in ends.items():   # join only where the curve runs on smoothly (two leaves of a double door meet at a cusp)
        if len(ks) == 2:
            t0, t1 = tan(ks[0], E), tan(ks[1], E)
            if t0[0] * t1[0] + t0[1] * t1[1] < -0.8: par[find(ks[0])] = find(ks[1])
    comp = defaultdict(list)
    for k in range(len(pieces)): comp[find(k)].append(k)
    for ks in comp.values():
        deg = defaultdict(int); pts = {}
        for k in ks:
            for q in (pieces[k][1], pieces[k][4]): deg[key(q)] += 1; pts[key(q)] = (q.x, q.y)
        tips = [pts[e] for e, n in deg.items() if n == 1]
        if len(tips) != 2: continue
        yield tips[0], tips[1], [(pieces[k][j].x, pieces[k][j].y) for k in ks for j in (2, 3)]
loose = []
if True:
    for P0, P1, ctrl in arc_chains():
        chord = math.dist(P0, P1); r = chord / math.sqrt(2)
        if not (1.4 * FT <= r <= 4.2 * FT): continue
        M = ((P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2)
        vx, vy = (P1[0] - P0[0]) / chord, (P1[1] - P0[1]) / chord; nx, ny = -vy, vx
        cm =(sum(c[0] for c in ctrl) / len(ctrl), sum(c[1] for c in ctrl) / len(ctrl))
        C = max([(M[0] + nx * chord / 2, M[1] + ny * chord / 2), (M[0] - nx * chord / 2, M[1] - ny * chord / 2)], key=lambda c: math.dist(c, cm))
        best = None
        for Pk in (P0, P1):
            L = math.dist(C, Pk); ux, uy = (Pk[0] - C[0]) / L, (Pk[1] - C[1]) / L
            sc = stub_in(Pk, ux, uy, 0.3 * FT) + stub_in(C, -ux, -uy, 0.3 * FT)
            if best is None or sc > best[0]: best = (sc, Pk)
        if best[0] >= 1.2:
            bridges.append(LineString([C, best[1]]).buffer(1.0, cap_style=2)); nd += 1
        else:
            loose.append((C, P0, P1))
# double doors: two unbridged leaves whose free ends meet -> bridge hinge to hinge
for j in range(len(loose)):
    for k in range(j + 1, len(loose)):
        Cj, Ck = loose[j][0], loose[k][0]
        if any(math.dist(e1, e2) < 0.4 * FT for e1 in loose[j][1:] for e2 in loose[k][1:]) and 2.5 * FT < math.dist(Cj, Ck) < 8.5 * FT:
            bridges.append(LineString([Cj, Ck]).buffer(1.0, cap_style=2)); nd += 1

# 3a. door leaves (Revit draws swings as dashed polylines, so use the leaf instead): a 1.5-4 ft line with one end on a wall
#     jamb (hinge) and the other in the room; if the wall line beside the hinge is open for the leaf's length and closes again
#     just past it, that is the doorway -> bridge it.
nl = 0
if a.door_leaves:
    import numpy as np
    from shapely.prepared import prep
    wp = prep(walls.buffer(0.8)); wt = a.leaf_probe_pt
    seen = []
    for x in drawings:
        if x['type'] != 's' or round(x.get('width') or 0, 2) in skipw: continue
        for it in x['items']:
            if it[0] != 'l': continue
            for E, F in (((it[1].x, it[1].y), (it[2].x, it[2].y)), ((it[2].x, it[2].y), (it[1].x, it[1].y))):
                L = math.dist(E, F)
                if not (1.5 * FT <= L <= 4.0 * FT) or not wp.contains(Point(E)) or wp.contains(Point(F)): continue
                ux, uy = (F[0] - E[0]) / L, (F[1] - E[1]) / L
                for s in (1, -1):
                    vx, vy = -uy * s, ux * s
                    P = lambda t: Point(E[0] + vx * t - ux * wt, E[1] + vy * t - uy * wt)
                    if any(wp.contains(P(t)) for t in np.linspace(0.15 * L, 0.85 * L, 8)): continue
                    if not wp.contains(P(L + 3)): continue
                    key = (round(E[0] + vx * L / 2), round(E[1] + vy * L / 2))
                    if any(abs(key[0] - k[0]) < 6 and abs(key[1] - k[1]) < 6 for k in seen): continue
                    seen.append(key)
                    bridges.append(LineString([(E[0] - ux * wt, E[1] - uy * wt), (E[0] + vx * (L + 3) - ux * wt, E[1] + vy * (L + 3) - uy * wt)]).buffer(wt + 1, cap_style=2)); nl += 1

# 3b. doorway closer (needed when door swings aren't drawn as solid arcs, e.g. Revit dashed swings): fill any straight
#     gap between two wall ends up to --close-gaps-ft long whose filled strip is no thicker than a wall.
ng = 0
if a.close_gaps_ft > 0:
    import numpy as np, cv2
    from shapely.geometry import box as sbox
    gx0, gy0, gx1, gy1 = walls.bounds; pad = 10
    Wd, Hd = int(gx1 - gx0 + 2 * pad), int(gy1 - gy0 + 2 * pad)
    M = np.zeros((Hd, Wd), np.uint8)
    for g in getattr(walls, 'geoms', [walls]):
        cv2.fillPoly(M, [np.array([(x - gx0 + pad, y - gy0 + pad) for x, y in g.exterior.coords], np.int32)], 255)
        for h in g.interiors:
            cv2.fillPoly(M, [np.array([(x - gx0 + pad, y - gy0 + pad) for x, y in h.coords], np.int32)], 0)
    L = int(a.close_gaps_ft * FT); tmax = a.max_wall_ft * FT; SL = a.gap_stub_ft * FT
    def gapfill(A):   # rows of A: fill gaps <= L between two wall runs when at least one of them runs on >= SL along the row
        out = np.zeros_like(A)
        for yy in range(A.shape[0]):
            row = A[yy] > 0
            if not row.any(): continue
            dd = np.diff(np.concatenate(([0], row.astype(np.int8), [0])))
            st, en = np.where(dd == 1)[0], np.where(dd == -1)[0]
            for k in range(len(st) - 1):
                g0, g1 = en[k], st[k + 1]
                if 0 < g1 - g0 <= L and max(en[k] - st[k], en[k + 1] - st[k + 1]) >= SL:
                    out[yy, g0:g1] = 255
        return out
    for horiz in (True, False):
        add = gapfill(M) if horiz else gapfill(M.T).T
        n, lab, st, _ = cv2.connectedComponentsWithStats(add)
        for i in range(1, n):
            x, y, w, h, ar = st[i]
            length, thick = (w, h) if horiz else (h, w)
            if thick <= tmax and length >= 1.4 * FT and ar >= 0.6 * w * h:
                bridges.append(sbox(x + gx0 - pad, y + gy0 - pad, x + w + gx0 - pad, y + h + gy0 - pad)); ng += 1

# 4. manual closures (guardrails, cased openings the script can't see)
man = []
cf = a.closures or os.path.join(a.out, f'closures_p{a.page}.json')
if os.path.exists(cf):
    man = [LineString(seg).buffer(1.0, cap_style=2) for seg in json.load(open(cf))]
print(f'page {a.page}: wall pieces {len(polys)}, opening bridges {len(bridges) - nd - ng - nl}, door swings {nd}, door leaves {nl}, doorway gaps closed {ng}, manual closures {len(man)}')

walls = unary_union([walls] + bridges + man)
r = a.close_ft * FT
closed = unary_union([walls.buffer(r, join_style=2, mitre_limit=10).buffer(-r, join_style=2, mitre_limit=10), walls])
geoms = getattr(closed, 'geoms', [closed])
holes = []
for g in geoms:
    for h in g.interiors:
        hp = Polygon(h).difference(closed)
        for part in getattr(hp, 'geoms', [hp]):
            if part.area / FT / FT > a.min_sf: holes.append(part)
foot = Polygon(max(geoms, key=lambda g: Polygon(g.exterior).area).exterior)
holes.sort(key=lambda h: (round(h.centroid.y / (3 * FT)), h.centroid.x))

# 5. per-room numbers: wall length = boundary on the original walls + exterior bridges; openings to other rooms excluded
words = p.get_text('words'); w0 = walls0.buffer(2.0); rows = []
for i, h in enumerate(holes):
    others = unary_union([g for j, g in enumerate(holes) if j != i]).buffer(4.0)
    B = h.exterior; Lw = B.intersection(w0).length; rest = B.difference(w0)
    Li = rest.intersection(others).length; Le = rest.length - Li
    inside = sorted([w for w in words if h.contains(Point((w[0] + w[2]) / 2, (w[1] + w[3]) / 2))], key=lambda w: (round(w[1] / 4), w[0]))
    label = ' '.join(w[4] for w in inside if not any(c.isdigit() for c in w[4]) or w[4].startswith('#'))[:80]
    x0, y0, x1, y1 = h.bounds
    rows.append(dict(i=i, area=round(h.area / FT / FT, 1), perim=round(h.length / FT, 1), w=round((x1 - x0) / FT, 2),
                     d=round((y1 - y0) / FT, 2), wall_len=round((Lw + Le) / FT, 1), open_len=round(Li / FT, 1),
                     cx=round(h.centroid.x), cy=round(h.centroid.y), label=label))
for rr in rows: print(rr)
print(f'footprint {foot.area / FT / FT:.0f} SF outer, rooms {sum(rr["area"] for rr in rows):.0f} SF net')
pickle.dump(dict(walls=walls, walls0=walls0, closed=closed, holes=holes, foot=foot), open(os.path.join(a.out, f'rooms_p{a.page}.pkl'), 'wb'))

# 6. review overlay: numbered rooms over the sheet, cropped to the building
from PIL import Image, ImageDraw
pad = 3 * FT; bx = foot.bounds; clip = fitz.Rect(bx[0] - pad, bx[1] - pad, bx[2] + pad, bx[3] + pad); S = 1.5
pix = p.get_pixmap(matrix=fitz.Matrix(S, S), clip=clip)
im = Image.frombytes('RGB', (pix.width, pix.height), pix.samples).convert('RGBA')
ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(ov)
T = lambda cs: [((x - clip.x0) * S, (y - clip.y0) * S) for x, y in cs]
for i, h in enumerate(holes):
    col = ((i * 67) % 200 + 40, (i * 131) % 200 + 40, (i * 197) % 200 + 40, 85)
    for g in getattr(h, 'geoms', [h]): dr.polygon(T(g.exterior.coords), fill=col, outline=(220, 0, 0, 255))
    c = h.representative_point(); dr.text(((c.x - clip.x0) * S, (c.y - clip.y0) * S), f'{i}: {rows[i]["area"]:.0f}', fill=(0, 0, 0, 255))
for g in bridges + man:   # every opening the script (or a closure) shut, in blue, so leaks and false closures are easy to spot
    for gg in getattr(g, 'geoms', [g]):
        if hasattr(gg, 'exterior'): dr.polygon(T(gg.exterior.coords), outline=(0, 60, 255, 255))
Image.alpha_composite(im, ov).convert('RGB').save(os.path.join(a.out, f'rooms_p{a.page}.png'))
# overlay pixel (px, py) -> page point: (overlay_origin[0] + px / 1.5, overlay_origin[1] + py / 1.5); use for closures
json.dump(dict(page=a.page, pt_per_ft=FT, footprint_sf=round(foot.area / FT / FT, 1), overlay_origin=[round(clip.x0, 1), round(clip.y0, 1)],
               overlay_scale=S, rooms=rows), open(os.path.join(a.out, f'rooms_p{a.page}.json'), 'w'), indent=1)
print('review overlay:', os.path.join(a.out, f'rooms_p{a.page}.png'))
```

### kit/schedule.py
```python
"""Turn the rooms found on each plan sheet into a named room schedule with floor, wall and ceiling SF.
Usage: python3 schedule.py job_config.json --work work > work/schedule.txt
Reads work/rooms_pN.json for every level in the config; writes work/room_schedule.json.

Config (JSON):
{ "job": "2121 Elderberry Rd (2129)",
  "levels": [ {"page": 8, "name": "Lower", "height_ft": 9.9, "area_sheet_sf": 1654}, ... ],
              # add "area_sheet_includes_garage": true when the area sheet counts the garage in that level (Dexter)
  "rooms": [                                   # first match wins, checked in order, per page
    {"page": 8, "match": "FAMILY", "name": "Family room + stair hall *", "finish": "Carpet", "stair_sf": 111},
    {"page": 9, "area": 25.7, "merge_into": "Study"},          # unlabeled piece, matched by area (+/-1 SF)
    {"page": 9, "index": 4, "name": "...", "finish": "..."},   # or by room number on the overlay
    {"page": 9, "match": "SLOPED CONCRETE", "name": "Garage (both bays)", "finish": "Concrete", "garage": true, "height_ft": 11.1},
    {"page": 10, "match": "MASTER BEDROOM", "name": "Primary bedroom (vaulted)", "finish": "Hardwood", "vault_span_ft": 16.0, "vault_pitch": 6},
    {"page": 10, "match": "OPEN TO BELOW", "name": "Open to below", "finish": "-", "open_to_below": true, "band_ft": 1.05},
    {"page": 8, "match": "CRAWLSPACE", "skip": true},
    {"page": 8, "match": "MECHANICAL", "name": "Mechanical / storage", "finish": "Unfinished", "unfinished": true},
    {"page": 9, "match": "STUDY", "name": "Study", "finish": "Hardwood", "floor_sf": 215, "ceil_sf": 215, "note": "reviewed 10/23"} ] }
Finish names drive the totals: use Hardwood / Carpet / Tile / Concrete / Unfinished (add "(confirm)" if unsure).
"unfinished": true keeps a room (e.g. an unfinished mechanical room outside the area sheet) in the schedule but out of the
finished totals and the area-sheet reconciliation."""
import argparse, json, math, os, collections

ap = argparse.ArgumentParser()
ap.add_argument('config'); ap.add_argument('--work', default='work')
a = ap.parse_args()
cfg = json.load(open(a.config))
levels = {lv['page']: lv for lv in cfg['levels']}
order = [lv['name'] for lv in cfg['levels']]
rows, unmatched = [], []
for pg, lv in levels.items():
    rooms = json.load(open(os.path.join(a.work, f'rooms_p{pg}.json')))['rooms']
    rules = [r for r in cfg['rooms'] if r['page'] == pg]
    for rm in rooms:
        rule = None
        for r in rules:
            if ('index' in r and r['index'] == rm['i']) or ('match' in r and r['match'] in rm['label']) \
               or ('area' in r and abs(r['area'] - rm['area']) <= 1.0):
                rule = r; break
        if rule is None:
            unmatched.append((pg, rm)); continue
        if rule.get('skip'): continue
        rows.append(dict(rule=rule, level=lv['name'], page=pg, i=rm['i'], area=rm['area'], wall_len=rm['wall_len'],
                         name=rule.get('name') or rule.get('merge_into'), merge=rule.get('merge_into')))
# merge pieces (study bay, second garage bay...) into their room
for m in [r for r in rows if r['merge']]:
    tgt = [r for r in rows if r['name'] == m['merge'] and not r['merge'] and r['page'] == m['page']]
    if not tgt: raise SystemExit(f'merge target {m["merge"]} not found')
    tgt[0]['area'] += m['area']; tgt[0]['wall_len'] += m['wall_len']; rows.remove(m)
out = []
for r in rows:
    ru = r['rule']; h = ru.get('height_ft', levels[r['page']]['height_ft'])
    kind = 'garage' if ru.get('garage') else 'otb' if ru.get('open_to_below') else 'unfinished' if ru.get('unfinished') else 'room'
    floor = r['area'] - ru.get('stair_sf', 0); wall = r['wall_len'] * h; ceil = r['area']
    if kind == 'otb':
        floor = None; wall = r['wall_len'] * (h + ru.get('band_ft', 1.0))
    if 'vault_span_ft' in ru:
        pitch = ru.get('vault_pitch', 6) / 12.0; span = ru['vault_span_ft']
        ceil = r['area'] * math.sqrt(1 + pitch ** 2); wall += span * (span / 2 * pitch)  # two gable triangles
    if 'floor_sf' in ru: floor = ru['floor_sf']
    if 'ceil_sf' in ru: ceil = ru['ceil_sf']
    out.append(dict(level=r['level'], name=r['name'], finish=ru.get('finish', '?'), kind=kind, type=ru.get('type', ''), page=r['page'], index=r['i'],
                    floor=None if floor is None else round(floor), wall=round(wall), ceil=round(ceil),
                    raw_area=round(r['area'], 1), height_ft=h, stair_sf=ru.get('stair_sf', 0), note=ru.get('note', '')))
rank = {'room': 0, 'unfinished': 1, 'garage': 2, 'otb': 3}
out.sort(key=lambda r: (order.index(r['level']), rank[r['kind']], -(r['floor'] or 0)))
json.dump(out, open(os.path.join(a.work, 'room_schedule.json'), 'w'), indent=1)

for r in out:
    print(f"{r['level']:6} {r['name'][:40]:40} {r['finish']:20} floor {str(r['floor']):>5} wall {r['wall']:>6} ceil {r['ceil']:>6}  [{r['kind']}]")
fin = collections.Counter(); lvl = collections.defaultdict(lambda: [0, 0, 0])
for r in out:
    if r['kind'] == 'room':
        fin[r['finish'].split(' ')[0]] += r['floor'] or 0
    if r['kind'] not in ('garage', 'unfinished'):
        lvl[r['level']][0] += r['floor'] or 0; lvl[r['level']][1] += r['wall']; lvl[r['level']][2] += r['ceil']
print('\nfloor SF by finish:', dict(fin))
print('by level [floor, wall, ceiling] (garage and unfinished excluded):', dict(lvl))
print('totals (garage and unfinished excluded): walls', sum(v[1] for v in lvl.values()), 'ceilings', sum(v[2] for v in lvl.values()))
for g in [r for r in out if r['kind'] in ('garage', 'unfinished')]: print(g['kind'] + ':', g['name'], g['floor'], 'floor', g['wall'], 'walls', g['ceil'], 'ceiling')
# area sheet (gross, to the outside of the walls) vs floor-finish area: the gap is walls/chases + stair openings
print('\nArea sheet vs floor finish [sheet, walls & chases by difference, stair openings, floor finish]:')
for lv in cfg['levels']:
    if 'area_sheet_sf' not in lv: continue
    kinds = ('room', 'garage') if lv.get('area_sheet_includes_garage') else ('room',)
    fl = sum(r['floor'] or 0 for r in out if r['level'] == lv['name'] and r['kind'] in kinds)
    st = sum(r['stair_sf'] for r in out if r['level'] == lv['name'] and r['kind'] == 'room')
    print(f"  {lv['name']:8} {lv['area_sheet_sf']:>6} {lv['area_sheet_sf'] - fl - st:>6} {st:>6} {fl:>6}")
if unmatched:
    print('\nUNMATCHED rooms - add a rule (match / area / index) or skip:')
    for pg, rm in unmatched: print(f"  page {pg} #{rm['i']} {rm['area']} SF label='{rm['label']}'")
```

### kit/tags.py
```python
"""Revit sets: list the room tags (NAME / number / FINISH / H: height) on a plan page and the rooms.py region each tag sits in.
Usage: python3 tags.py plans.pdf PAGE work   (run rooms.py on the page first). Writes work/tags_pPAGE.json.
Tags placed outside their room show the wrong region (or None): match those by door number in job_config.json."""
import pymupdf as fitz, re, sys, json, pickle
from shapely.geometry import Point
pdf, pg, work = sys.argv[1], int(sys.argv[2]), sys.argv[3]
p = fitz.open(pdf)[pg - 1]
W = p.get_text('words')
lines = {}
for w in W:
    key = (w[5], w[6])
    lines.setdefault(key, []).append(w)
L = []
for k, ws in lines.items():
    ws.sort(key=lambda w: w[0]); x0 = min(w[0] for w in ws); x1 = max(w[2] for w in ws); y0 = min(w[1] for w in ws); y1 = max(w[3] for w in ws)
    L.append(dict(t=' '.join(w[4] for w in ws), x0=x0, x1=x1, y0=y0, y1=y1, cx=(x0 + x1) / 2))
P = pickle.load(open(f'{work}/rooms_p{pg}.pkl', 'rb'))['holes']
out = []
for l in L:
    if not re.fullmatch(r'\d{3}', l['t']): continue
    near = lambda dy0, dy1: [m for m in L if abs(m['cx'] - l['cx']) < 25 and l['y0'] + dy0 < (m['y0'] + m['y1']) / 2 < l['y0'] + dy1 and m is not l]
    above = sorted(near(-30, -1), key=lambda m: -m['y0'])
    below = sorted(near(1, 48), key=lambda m: m['y0'])
    name = ' '.join(m['t'] for m in sorted(above[:2], key=lambda m: m['y0']) if not m['t'].startswith('H:'))
    fin = next((m['t'] for m in below if not m['t'].startswith('H:')), '')
    h = next((m['t'] for m in below if m['t'].startswith('H:')), '')
    pt = Point(l['cx'], (l['y0'] + l['y1']) / 2)
    reg = next((i for i, g in enumerate(P) if g.contains(pt)), None)
    out.append(dict(num=l['t'], name=name, finish=fin, height=h, region=reg, x=round(l['cx']), y=round(l['y0'])))
out.sort(key=lambda o: o['num'])
for o in out: print(o)
json.dump(out, open(f'{work}/tags_p{pg}.json', 'w'), indent=1)
```

### kit/casework.py
```python
"""Closet and built-in runs from the casework layer, per room found by rooms.py.
Usage: python3 casework.py plans.pdf PAGE work [--layer A-FLOR-CASE] [--width 1.14] [--rooms 0,8,9] [--pt-per-ft 18]
For each room it lists the casework lines inside it (shelf fronts, locker/bench outlines, built-in faces) and the
run measured along the wall: each line is carried to the wall behind it, ends that stop within --reach-ft of a wall are
carried to that wall, and the shelf depth is taken off once at each inside corner where two runs meet.
Read the result against the plan notes (R & S = rod and shelf, "(2) R & S" = double hang, SHELVES = shelves only)."""
import argparse, math, pickle, json, collections, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pymupdf as fitz
from shapely.geometry import LineString, Point
from pdfparse import parse
ap = argparse.ArgumentParser()
ap.add_argument('pdf'); ap.add_argument('page', type=int); ap.add_argument('work')
ap.add_argument('--layer', default='A-FLOR-CASE'); ap.add_argument('--width', type=float, default=1.14)
ap.add_argument('--rooms', default=''); ap.add_argument('--pt-per-ft', type=float, default=18.0)
ap.add_argument('--reach-ft', type=float, default=2.6)
a = ap.parse_args(); FT = a.pt_per_ft
d = fitz.open(a.pdf)
holes = pickle.load(open(os.path.join(a.work, f'rooms_p{a.page}.pkl'), 'rb'))['holes']
meta = {r['i']: r for r in json.load(open(os.path.join(a.work, f'rooms_p{a.page}.json')))['rooms']}
segs = []
for o in parse(d, a.page - 1):
    if not (o['layer'] or '').endswith(a.layer) or o['kind'] not in ('S', 's') or abs(o['w'] - a.width) > 0.05: continue
    for sp in o['paths']:
        for p, q in zip(sp, sp[1:]):
            if math.dist(p, q) > 0.25 * FT: segs.append((p, q))
def merge(ss):   # merge collinear touching axis-aligned pieces
    H = collections.defaultdict(list); V = collections.defaultdict(list); other = []
    for p, q in ss:
        if abs(p[1] - q[1]) < 0.6: H[round((p[1] + q[1]) / 2)].append(sorted((p[0], q[0])))
        elif abs(p[0] - q[0]) < 0.6: V[round((p[0] + q[0]) / 2)].append(sorted((p[1], q[1])))
        else: other.append((p, q))
    out = []
    for y, iv in H.items():
        iv.sort(); cur = list(iv[0])
        for s, e in iv[1:]:
            if s <= cur[1] + 1.0: cur[1] = max(cur[1], e)
            else: out.append(((cur[0], y), (cur[1], y))); cur = [s, e]
        out.append(((cur[0], y), (cur[1], y)))
    for x, iv in V.items():
        iv.sort(); cur = list(iv[0])
        for s, e in iv[1:]:
            if s <= cur[1] + 1.0: cur[1] = max(cur[1], e)
            else: out.append(((x, cur[0]), (x, cur[1]))); cur = [s, e]
        out.append(((x, cur[0]), (x, cur[1])))
    return out + other
want = [int(x) for x in a.rooms.split(',') if x] or range(len(holes))
res = []
for i in want:
    P = holes[i]; inner = P.buffer(0.5)
    mine = merge([(p, q) for p, q in segs if inner.contains(LineString([p, q]).interpolate(0.5, normalized=True))])
    mine = [s for s in mine if math.dist(*s) > 0.8 * FT]
    B = P.exterior; runs = []; total = 0.0
    for p, q in mine:
        L = math.dist(p, q); ux, uy = (q[0] - p[0]) / L, (q[1] - p[1]) / L
        mid = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); depth = B.distance(Point(mid))
        ext = 0.0
        for E, sgn in ((p, -1), (q, 1)):   # carry each end to the wall if one is close ahead
            ray = LineString([E, (E[0] + sgn * ux * a.reach_ft * FT, E[1] + sgn * uy * a.reach_ft * FT)])
            hit = ray.intersection(B)
            if not hit.is_empty: ext += min(Point(E).distance(g) for g in getattr(hit, 'geoms', [hit]))
        runs.append(dict(len_ft=round(L / FT, 2), carried_ft=round((L + ext) / FT, 2), off_wall_ft=round(depth / FT, 2),
                         p=[round(v) for v in p], q=[round(v) for v in q]))
    corners = 0
    for j in range(len(mine)):
        for k in range(j + 1, len(mine)):
            if min(math.dist(e1, e2) for e1 in mine[j] for e2 in mine[k]) < 0.6 * FT: corners += 1
    along = sum(r['carried_ft'] for r in runs if r['off_wall_ft'] < a.reach_ft) - corners * (sum(r['off_wall_ft'] for r in runs) / max(len(runs), 1))
    res.append(dict(room=i, label=meta[i]['label'][:40], area=meta[i]['area'], runs=runs, inside_corners=corners, along_wall_ft=round(along, 1)))
    print(f"room {i} ({meta[i]['area']} SF) '{meta[i]['label'][:40]}': {len(runs)} lines, {corners} corners, about {along:.1f} LF along the wall")
    for r in runs: print('    ', r)
json.dump(res, open(os.path.join(a.work, f'casework_p{a.page}.json'), 'w'), indent=1)
```

### kit/elevations.py
```python
"""Exterior wall material areas (stucco, stone, siding, glass) from the hatch patterns on an elevation sheet.
Usage: python3 elevations.py plans.pdf PAGE --out work [--split top,bottom] [--pt-per-ft 18]
        [--stone-layers -SCRN-60] [--line-layer -LW10-A] [--glass-layers -ELEVS-WINDOW_SHADE] [--glass-gray 0.6]
        [--exclude -DIMS,-NOTE,C-PROP,C-PROP-ESMT]
Defaults are the Goerig Design (Elderberry) drafting conventions: stucco = zero-length dot hatch on any layer,
stone = -SCRN-60 plus short angled -LW10-A strokes, siding = long vertical -LW10-A lines, glass = gray (0.6) fills
or the window-shade layer. Run inspect_plans.py first and CHECK THE PNG: another architect's hatches will differ.
Areas are net of glass; walls hidden behind projections aren't seen, so treat totals as minimums."""
import argparse, json, math, os
import numpy as np, cv2
import pymupdf as fitz
from pdfparse import parse

ap = argparse.ArgumentParser()
ap.add_argument('pdf'); ap.add_argument('page', type=int)
ap.add_argument('--out', default='work')
ap.add_argument('--split', default='top,bottom', help='names for the elevations stacked on the sheet (top half, bottom half); use one name for a full sheet')
ap.add_argument('--pt-per-ft', type=float, default=18.0)
ap.add_argument('--stone-layers', default='-SCRN-60')
ap.add_argument('--line-layer', default='-LW10-A')
ap.add_argument('--glass-layers', default='-ELEVS-WINDOW_SHADE')
ap.add_argument('--glass-gray', type=float, default=0.6)
ap.add_argument('--exclude', default='-DIMS,-NOTE,C-PROP,C-PROP-ESMT')
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
d = fitz.open(a.pdf); pg = d[a.page - 1]
out = parse(d, a.page - 1)
STONE = set(a.stone_layers.split(',')); LINE = a.line_layer; GLASS = set(a.glass_layers.split(',')); EXC = set(a.exclude.split(','))
S = 0.5; W, H = int(pg.rect.width * S), int(pg.rect.height * S); FTPX = a.pt_per_ft * S
blank = lambda: np.zeros((H, W), np.uint8)
stucco, stone, shingle, siding, win, amb, amb2 = (blank() for _ in range(7))
P = lambda q: (int(round(q[0] * S)), int(round(q[1] * S)))
wboxes = []
for o in out:
    if o['layer'] in GLASS or (o['kind'] in ('f', 'b', 'B', 'F') and o['rg'] and abs(o['rg'][0] - a.glass_gray) < 0.02):
        for sp in o['paths']:
            pts = np.array([P(q) for q in sp], np.int32)
            if len(pts) >= 3:
                cv2.fillPoly(win, [pts], 255)
                xs = [q[0] for q in sp]; ys = [q[1] for q in sp]; wboxes.append((min(xs) - 4, min(ys) - 4, max(xs) + 4, max(ys) + 4))
inwin = lambda q: any(x0 <= q[0] <= x1 and y0 <= q[1] <= y1 for x0, y0, x1, y1 in wboxes)
for o in out:
    if o['kind'] != 'S': continue
    L = o['layer']
    if L in EXC or (L and ('TB' in L or 'SHBD' in L)): continue
    for sp in o['paths']:
        for p0, p1 in zip(sp, sp[1:]):
            ln = math.dist(p0, p1)
            if ln < 0.05: cv2.circle(stucco, P(p0), 1, 255, -1); continue      # stucco dot hatch
            vert = abs(p0[0] - p1[0]) < 0.05; hor = abs(p0[1] - p1[1]) < 0.05
            if L in STONE or (L == LINE and not vert and ln < 60 and not inwin(p0)):
                if vert and ln < 4: cv2.line(shingle, P(p0), P(p1), 255, 1)
                elif not vert and not hor: cv2.line(stone, P(p0), P(p1), 255, 1)
                elif vert: cv2.line(stone, P(p0), P(p1), 255, 1)
                else: cv2.line(amb, P(p0), P(p1), 255, 1)
            elif L == LINE and vert and ln > 30 and not inwin(p0) and not inwin(p1):
                cv2.line(siding, P(p0), P(p1), 255, 1)
            elif L == LINE and vert and 4 <= ln <= 30 and not inwin(p0) and not inwin(p1):
                cv2.line(amb2, P(p0), P(p1), 255, 1)
ell = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))
shd = cv2.dilate(shingle, ell(int(FTPX * 1.5))); std = cv2.dilate(stone, ell(int(FTPX * 1.5)))
shingle |= cv2.bitwise_and(amb, shd); stone |= cv2.bitwise_and(amb, cv2.bitwise_and(std, cv2.bitwise_not(shd)))
stone |= cv2.bitwise_and(amb2, cv2.dilate(stone, ell(int(FTPX))))
def close(m, r): return cv2.morphologyEx(m, cv2.MORPH_CLOSE, ell(2 * r + 1))
def closeh(m, r): return cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_RECT, (2 * r + 1, 3)))
def clean(m, minsf=4):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); o = np.zeros_like(m)
    for i in range(1, n):
        if st[i, 4] >= minsf * FTPX * FTPX: o[lab == i] = 255
    return o
def fillholes(m, maxsf=40):
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.bitwise_not(m), connectivity=4); o = m.copy()
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        if ar <= maxsf * FTPX * FTPX and x > 0 and y > 0 and x + w < W and y + h < H: o[lab == i] = 255
    return o
St = clean(close(stucco, int(0.5 * FTPX))); Sn = clean(close(stone, int(0.6 * FTPX)))
Sh = clean(close(shingle, int(0.6 * FTPX))); Sd = clean(closeh(siding, int(0.6 * FTPX)))
Sn = fillholes(Sn); St = fillholes(St, 10); Sd = fillholes(Sd, 10)
nw = cv2.bitwise_not(win)
St &= nw; Sn &= nw & cv2.bitwise_not(St); Sd &= nw & cv2.bitwise_not(St) & cv2.bitwise_not(Sn); Sh &= cv2.bitwise_not(St | Sn | Sd)
names = a.split.split(','); bands = [(H * k // len(names), H * (k + 1) // len(names)) for k in range(len(names))]
res = {}
for nm, (y0, y1) in zip(names, bands):
    res[nm] = {k: round(int((m[y0:y1] > 0).sum()) / (FTPX * FTPX), 1)
               for k, m in dict(stucco=St, stone=Sn, siding=Sd, glass=win, roof_seen=Sh).items()}
print(json.dumps(res, indent=1))
json.dump(res, open(os.path.join(a.out, f'elev_p{a.page}.json'), 'w'), indent=1)
vis = np.full((H, W, 3), 255, np.uint8)
vis[Sh > 0] = (255, 200, 150); vis[Sd > 0] = (120, 200, 120); vis[Sn > 0] = (230, 140, 90); vis[St > 0] = (120, 120, 240); vis[win > 0] = (60, 60, 60)
cv2.imwrite(os.path.join(a.out, f'elev_p{a.page}.png'), vis)
print('review image:', os.path.join(a.out, f'elev_p{a.page}.png'), '(blue stucco, orange stone, green siding, dark glass, peach roof)')
```

### kit/layer_measure.py
```python
"""Measure one CAD layer on a sheet, or count tags/text, for the rough-trade quantities.
Usage:
  python3 layer_measure.py plans.pdf PAGE --layer S-CONCRETE [--width 0.6] [--pt-per-ft 18]
      -> stroke length (LF), path count and filled area (SF) for every layer whose name contains the text.
         Foundation wall LF = S-CONCRETE stroke length / 2 (both faces drawn). Footing LF from S-FTG the same way.
  python3 layer_measure.py plans.pdf PAGES --text 'SD|CO|4"'
      -> counts the words on each sheet that match the regex exactly.
         PAGES can be "21,22,23". Use for smoke/CO detectors, can-light tags, fixture marks, window marks."""
import argparse, math, re, collections
import pymupdf as fitz
from pdfparse import parse

ap = argparse.ArgumentParser()
ap.add_argument('pdf'); ap.add_argument('pages')
ap.add_argument('--layer', default=None); ap.add_argument('--width', type=float, default=None)
ap.add_argument('--text', default=None); ap.add_argument('--pt-per-ft', type=float, default=18.0)
a = ap.parse_args()
d = fitz.open(a.pdf); FT = a.pt_per_ft
for pg in [int(x) for x in a.pages.split(',')]:
    if a.text:
        rx = re.compile(a.text)
        hits = [w[4] for w in d[pg - 1].get_text('words') if rx.fullmatch(w[4])]
        print(f'page {pg}: {len(hits)} matches', dict(collections.Counter(hits)))
        continue
    stats = collections.defaultdict(lambda: [0.0, 0, 0.0])
    for o in parse(d, pg - 1):
        L = o['layer'] or ''
        if a.layer and a.layer not in L: continue
        if a.width is not None and abs(o['w'] - a.width) > 0.02: continue
        s = stats[L]; s[1] += 1
        for sp in o['paths']:
            if o['kind'] in ('S', 's', 'B', 'b', 'B*', 'b*'):
                s[0] += sum(math.dist(p, q) for p, q in zip(sp, sp[1:]))
            if o['kind'] in ('f', 'F', 'f*', 'B', 'b', 'B*', 'b*') and len(sp) >= 3:
                s[2] += abs(sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(sp, sp[1:] + sp[:1]))) / 2
    for L, (ln, n, ar) in sorted(stats.items(), key=lambda kv: -kv[1][0]):
        print(f'page {pg} {L[:60]:60} paths {n:5}  stroke {ln / FT:9.1f} LF  fill {ar / FT / FT:9.1f} SF')
```

### kit/landscape.py
```python
"""Landscape quantities from a landscape concept image (or any colored site plan picture) lined up with the site plan PDF.
Usage: python3 landscape.py config.json --out work
config.json:
{ "plans": "plans.pdf", "site_page": 6, "pt_per_ft": 9,                      # site plan sheet and its scale (1/8" = 9 pt per ft)
  "image": "landscape_concept.png",
  "corners": {"NW": [[394.1,136.7],[209.7,311.3]], "SE": [[1813.2,1220.2],[2220.7,1846.3]]},   # page pt -> image px, 2+ pairs
  "lot_corners": [[394.1,136.7],[1962.2,338.2],[2005.7,679.5],[1999.2,927.3],[1813.2,1220.2],[600,1220.2],[548.6,1025]],
  "lot_layer": "C-PROP",                          # optional: picks up the curved lot lines between corners from this layer
  "footprint_layers": ["|A-WALL","|A-GLAZ","|A-DOOR-SILL","|A-GLAZ-SILL","|A-DOOR"],   # house + patio + porch outline
  "classes": {"lawn": [[186,219,172],[199,229,176]], "drive": [[208,207,197]], ...},        # legend colors (sample them)
  "fill_inside_lot": ["paper"],                   # classes that are labels inside the lot: take the color around them
  "line_classes": ["wall"], "count_classes": {"tree": 500, "evergreen": 8000} }   # walls by centerline; symbols by count (min px)
Writes work/landscape.json (SF per class inside the lot, split inside/outside the house outline, pieces per class, wall LF,
symbol counts) and work/landscape.png (classes over the lot, house outline in red) - CHECK THE PNG.
Corner markers: find the lot-corner circles on the site plan (small curve-drawn circles) and the same circles in the image."""
import argparse, json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
import pymupdf as fitz
from PIL import Image, ImageDraw
from scipy import ndimage
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union, polygonize
from pdfparse import parse

ap = argparse.ArgumentParser(); ap.add_argument('config'); ap.add_argument('--out', default='work')
a = ap.parse_args(); C = json.load(open(a.config)); os.makedirs(a.out, exist_ok=True)
PT = C.get('pt_per_ft', 9.0)
# 1. page -> image transform (similarity, least squares over the corner pairs)
P = np.array([v[0] for v in C['corners'].values()], float); Q = np.array([v[1] for v in C['corners'].values()], float)
pc, qc = P.mean(0), Q.mean(0); s = np.sqrt(((Q - qc) ** 2).sum() / ((P - pc) ** 2).sum())
A = s; T = qc - s * pc
res = np.abs(A * P + T - Q).max(); print(f'scale {A:.4f} px/pt = {A * PT:.2f} px/ft; worst corner miss {res:.1f} px')
FT = A * PT; SF = FT * FT
d = fitz.open(C['plans']); objs = parse(d, C['site_page'] - 1)
# 2. lot polygon: corners, with any curved lot line between two corners taken from the lot layer
corners = [tuple(c) for c in C['lot_corners']]; poly = []
pts = [q for o in objs if (o['layer'] or '').endswith(C.get('lot_layer', '@@')) for sp in o['paths'] for q in sp]
for c0, c1 in zip(corners, corners[1:] + corners[:1]):
    poly.append(c0); ch = LineString([c0, c1]); L = ch.length
    mids = [q for q in pts if 0.02 * L < ch.project(Point(q)) < 0.98 * L and ch.distance(Point(q)) < 0.15 * L
            and min(math.dist(q, c) for c in corners) > 2]
    if mids and max(ch.distance(Point(q)) for q in mids) > 0.5 * PT:   # a real curve, not the straight dashed line
        poly += sorted(mids, key=lambda q: ch.project(Point(q)))
lot = Polygon(poly).buffer(0); lot = max(getattr(lot, 'geoms', [lot]), key=lambda g: g.area); print(f'lot {lot.area / PT / PT:,.0f} SF')
# 3. house + patio + porch outline from the plan linework
segs = []
for o in objs:
    if o['kind'] == 'S' and any((o['layer'] or '').endswith(l) for l in C.get('footprint_layers', [])):
        for sp in o['paths']:
            for p, q in zip(sp, sp[1:]):
                L = math.dist(p, q)
                if L > 0.2: ux, uy = (q[0] - p[0]) / L, (q[1] - p[1]) / L; segs.append(LineString([(p[0] - 1.5 * ux, p[1] - 1.5 * uy), (q[0] + 1.5 * ux, q[1] + 1.5 * uy)]))
faces = [f for f in polygonize(unary_union(segs)) if f.area / PT / PT < 1500] if segs else []
U = unary_union([f.buffer(0.3) for f in faces]) if faces else Polygon()
house = Polygon(max(getattr(U, 'geoms', [U]), key=lambda g: g.area).exterior) if faces else Polygon()
print(f'house + patio + porch outline {house.area / PT / PT:,.0f} SF')
# 4. classify the image
img = Image.open(C['image']).convert('RGB'); im = np.array(img).astype(int); H, W, _ = im.shape
def mask(pg):
    m = Image.new('L', (W, H), 0)
    if not pg.is_empty: ImageDraw.Draw(m).polygon([(A * x + T[0], A * y + T[1]) for x, y in pg.exterior.coords], fill=1)
    return np.array(m).astype(bool)
LOT, HOUSE = mask(lot), mask(house)
names = list(C['classes']); best = np.full((H, W), -1); bd = np.full((H, W), 1e9)
for k, n in enumerate(names):
    for c in C['classes'][n]:
        dd = np.abs(im - np.array(c)).sum(axis=2); u = dd < bd; bd[u] = dd[u]; best[u] = k
lab = np.where(bd <= C.get('tolerance', 18), best, -1)
for n in C.get('fill_inside_lot', []): lab[(lab == names.index(n)) & LOT] = -1
idx = ndimage.distance_transform_edt(lab < 0, return_distances=False, return_indices=True); full = lab[idx[0], idx[1]]
out = dict(lot_sf=round(lot.area / PT / PT), house_patio_porch_sf=round(house.area / PT / PT), px_per_ft=round(FT, 3), classes={})
for k, n in enumerate(names):
    m = (full == k) & LOT; mo = (m & ~HOUSE).astype(np.uint8)
    mo2 = cv2.morphologyEx(mo, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); nn, lb, st, cen = cv2.connectedComponentsWithStats(mo2)
    pieces = sorted([round(st[i, 4] / SF) for i in range(1, nn) if st[i, 4] / SF > 40], reverse=True)
    out['classes'][n] = dict(sf=round(m.sum() / SF), outside_house_sf=round(mo.sum() / SF), pieces_sf=pieces)
for n in C.get('line_classes', []):   # walls etc.: centerline length of each run
    from skimage.morphology import skeletonize
    m = ((full == names.index(n)) & LOT).astype(np.uint8); nn, lb, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.isin(lb, [i for i in range(1, nn) if st[i, 4] > 1000 and max(st[i, 2], st[i, 3]) > 10 * FT])
    m = cv2.dilate(keep.astype(np.uint8), np.ones((9, 9), np.uint8)); nn, lb, st, _ = cv2.connectedComponentsWithStats(m)
    out['classes'][n]['runs_lf'] = [round(skeletonize(lb == i).sum() * 1.06 / FT) for i in range(1, nn)]
for n, minpx in C.get('count_classes', {}).items():
    m = cv2.morphologyEx(((full == names.index(n)) & LOT).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    nn, lb, st, _ = cv2.connectedComponentsWithStats(m); out['classes'][n]['count'] = int(sum(1 for i in range(1, nn) if st[i, 4] >= minpx))
print(json.dumps(out, indent=1)); json.dump(out, open(os.path.join(a.out, 'landscape.json'), 'w'), indent=1)
rng = np.random.default_rng(3); pal = rng.integers(40, 230, (len(names) + 1, 3)).astype(np.uint8)
vis = pal[np.clip(full, 0, len(names))]; vis[~LOT] = 255; vis[HOUSE & LOT] = (vis[HOUSE & LOT] * 0.4 + np.array([255, 0, 0]) * 0.6).astype(np.uint8)
Image.fromarray(vis).resize((W // 3, H // 3)).save(os.path.join(a.out, 'landscape.png')); print('check:', os.path.join(a.out, 'landscape.png'), 'colors in order', names)
```

### kit/elev_rh.py
```python
"""Exterior materials from a Red Horse elevation sheet (PDFium print, no layers, page stored rotated 270 -> use the
unrotated copy, where elevation-vertical runs along page x and elevation-horizontal along page y).
  stone  = short / angled gray hatch strokes (0.5, 0.75, 0.35 gray pens), closed and hole-filled
  siding = gray strokes running elevation-vertical and >= --siding-min-ft long (board-and-batten / vertical siding)
  glass  = the smallest closed face around each gray glass tick ("//" marks, 0.25 gray, about 1.3 ft long)
Usage: python3 elev_rh.py plans0.pdf PAGE --out work --bands NAME:x0-x1,NAME:x0-x1 [--pt-per-ft 13.5] [--drop-siding x0,y0,x1,y1;...]
Writes work/elev_pPAGE.json and work/elev_pPAGE.png (blue stone, green siding, dark glass, red drop boxes). Smooth unhatched
wall areas are not classified; hidden walls are not seen - treat totals as minimums."""
import argparse, json, math, os
import numpy as np, cv2
import pymupdf as fitz
from shapely.geometry import LineString, Point
from shapely.ops import unary_union, polygonize

ap = argparse.ArgumentParser()
ap.add_argument('pdf'); ap.add_argument('page', type=int)
ap.add_argument('--out', default='work'); ap.add_argument('--bands', required=True)
ap.add_argument('--pt-per-ft', type=float, default=13.5)
ap.add_argument('--siding-min-ft', type=float, default=1.25)
ap.add_argument('--hatch-grays', default='0.5,0.75,0.35')
ap.add_argument('--tick-gray', type=float, default=0.25)
ap.add_argument('--drop-siding', default='', help='x0,y0,x1,y1;... rectangles in review-image px to take out of siding (roof seen edge-on)')
a = ap.parse_args(); FT = a.pt_per_ft
d = fitz.open(a.pdf); p = d[a.page - 1]; W, H = p.rect.width, p.rect.height
S = 0.5; FTPX = FT * S
grays = [float(v) for v in a.hatch_grays.split(',')]
stone = np.zeros((int(H * S) + 1, int(W * S) + 1), np.uint8); siding = stone.copy(); glass = stone.copy()
P = lambda q: (int(round(q.x * S)), int(round(q.y * S)))
ticks = []; frame = []
for x in p.get_drawings():
    col = tuple(round(v, 2) for v in (x.get('color') or ()))
    g = col[0] if col and col[0] == col[1] == col[2] else None
    for it in x['items']:
        if it[0] == 'l':
            A, B = it[1], it[2]; L = math.dist((A.x, A.y), (B.x, B.y))
            if x['type'] == 's' and g is not None and any(abs(g - gg) < 0.01 for gg in grays):
                vert = abs(B.y - A.y) < 0.02 * L + 0.05
                if vert and L >= a.siding_min_ft * FT: cv2.line(siding, P(A), P(B), 255, 1)
                else: cv2.line(stone, P(A), P(B), 255, 1)
            if x['type'] == 's' and g is not None and abs(g - a.tick_gray) < 0.01 and 0.8 * FT < L < 2.0 * FT and abs(A.x - B.x) > 0.2 * L and abs(A.y - B.y) > 0.2 * L:
                ticks.append(Point((A.x + B.x) / 2, (A.y + B.y) / 2))
            if L > 0.3:
                ux, uy = (B.x - A.x) / L, (B.y - A.y) / L
                frame.append(LineString([(A.x - 0.4 * ux, A.y - 0.4 * uy), (B.x + 0.4 * ux, B.y + 0.4 * uy)]))
        elif it[0] in ('re', 'qu'):
            r = it[1].rect if it[0] == 'qu' else it[1]
            frame.append(LineString([(r.x0, r.y0), (r.x1, r.y0), (r.x1, r.y1), (r.x0, r.y1), (r.x0, r.y0)]))
# glass panes: smallest face around each tick (frame lines of every pen, so mullions split panes)
faces = [f for f in polygonize(unary_union([s for s in frame if s.length < 40 * FT])) if f.area < 250 * FT * FT]
panes = []
for t in ticks:
    c = [f for f in faces if f.contains(t)]
    if c:
        f = min(c, key=lambda f: f.area)
        if not any(f.equals(q) for q in panes): panes.append(f)
for f in panes:
    cv2.fillPoly(glass, [np.array([(int(x * S), int(y * S)) for x, y in f.exterior.coords], np.int32)], 255)
ell = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
def clean(m, minsf=6):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); o = np.zeros_like(m)
    for i in range(1, n):
        if st[i, 4] >= minsf * FTPX * FTPX: o[lab == i] = 255
    return o
def fillholes(m, maxsf):
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.bitwise_not(m), connectivity=4); o = m.copy()
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        if ar <= maxsf * FTPX * FTPX and x > 0 and y > 0: o[lab == i] = 255
    return o
St = fillholes(clean(cv2.morphologyEx(stone, cv2.MORPH_CLOSE, ell(int(0.45 * FTPX)))), 6)
# siding lines run along page x; close across them (page y) with a short bar
Sd = cv2.morphologyEx(siding, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_RECT, (3, int(0.9 * FTPX) * 2 + 1)))
Sd = fillholes(clean(Sd), 4)
nw = cv2.bitwise_not(glass)
St &= nw; Sd &= nw & cv2.bitwise_not(St)
# work in the review-image frame (elevations upright): crop to the bands, rotate 90 CCW
xs = [float(b.split(':')[1].split('-')[0]) for b in a.bands.split(',')] + [float(b.split(':')[1].split('-')[1]) for b in a.bands.split(',')]
off = max(int(min(xs) * S) - 10, 0); end = int(max(xs) * S) + 10
R = lambda m: cv2.rotate(np.ascontiguousarray(m[:, off:end]), cv2.ROTATE_90_COUNTERCLOCKWISE)
St, Sd, Gl = R(St), R(Sd), R(glass); Hc = St.shape[0]
drops = []   # roof seen edge-on (standing seam) and other non-wall areas, rectangles in review-image px
for r in (a.drop_siding.split(';') if a.drop_siding else []):
    x0, y0, x1, y1 = [int(v) for v in r.split(',')]; Sd[y0:y1, x0:x1] = 0; drops.append((x0, y0, x1, y1))
res = {}
for band in a.bands.split(','):
    nm, rng = band.split(':'); x0, x1 = [float(v) for v in rng.split('-')]
    r0, r1 = Hc - 1 - (int(x1 * S) - off), Hc - 1 - (int(x0 * S) - off)    # page x -> image row after the rotation
    r0, r1 = max(r0, 0), min(r1, Hc)
    inb = [f for f in panes if x0 <= f.centroid.x <= x1]
    res[nm] = dict(stone=round(int((St[r0:r1] > 0).sum()) / FTPX ** 2), siding=round(int((Sd[r0:r1] > 0).sum()) / FTPX ** 2),
                   glass=round(sum(f.area for f in inb) / FT / FT), panes=len(inb), rows=[r0, r1])
print(json.dumps(res, indent=1)); print('ticks', len(ticks), 'panes', len(panes))
json.dump(res, open(os.path.join(a.out, f'elev_p{a.page}.json'), 'w'), indent=1)
vis = np.full(St.shape + (3,), 255, np.uint8)
vis[Sd > 0] = (120, 200, 120); vis[St > 0] = (230, 160, 90); vis[Gl > 0] = (60, 60, 60)
for x0, y0, x1, y1 in drops: cv2.rectangle(vis, (x0, y0), (x1, y1), (0, 0, 255), 1)
cv2.imwrite(os.path.join(a.out, f'elev_p{a.page}.png'), vis)
print('review image:', os.path.join(a.out, f'elev_p{a.page}.png'), '(blue stone, green siding, dark glass, red drop boxes)')
```

### kit/elev_goerig_flat.py
```python
"""Goerig Design elevations printed without layers (e.g. 'Approved Plans' city prints).
stucco = tiny black filled dots; brick = 0.4-gray stroke hatch (courses); light 0.8-gray strokes = lighter brick hatch;
glass = 0.6-gray fills. Usage: python3 elev_goerig_flat.py plans.pdf PAGE --out work --bands NAME:y0-y1,NAME:y0-y1 [--pt-per-ft 18]"""
import argparse, json, math, os
import numpy as np, cv2, pymupdf as fitz
ap=argparse.ArgumentParser(); ap.add_argument('pdf'); ap.add_argument('page',type=int); ap.add_argument('--out',default='work')
ap.add_argument('--bands',required=True); ap.add_argument('--pt-per-ft',type=float,default=18.0)
a=ap.parse_args(); FT=a.pt_per_ft; S=0.5; FP=FT*S
p=fitz.open(a.pdf)[a.page-1]; W,H=int(p.rect.width*S)+1,int(p.rect.height*S)+1
z=lambda: np.zeros((H,W),np.uint8); dots,brick,light,glass=z(),z(),z(),z()
P=lambda q:(int(round(q.x*S)),int(round(q.y*S)))
for x in p.get_drawings():
    col=tuple(round(v,2) for v in (x.get('color') or ())); fill=tuple(round(v,2) for v in (x.get('fill') or ()))
    r=x['rect']
    if x['type']=='fs' and fill==(0,0,0) and r.width<1.6 and r.height<1.6:
        cv2.circle(dots,P(r.tl),1,255,-1); continue
    if x.get('fill') and fill==(0.6,0.6,0.6):
        for it in x['items']:
            if it[0]=='re': cv2.rectangle(glass,P(it[1].tl),P(it[1].br),255,-1)
            elif it[0]=='qu': q=it[1]; cv2.fillPoly(glass,[np.array([P(q.ul),P(q.ur),P(q.lr),P(q.ll)],np.int32)],255)
        pts=[P(it[1]) for it in x['items'] if it[0]=='l']
        if len(pts)>=3: cv2.fillPoly(glass,[np.array(pts,np.int32)],255)
        continue
    if x['type']=='s' and col in ((0.4,0.4,0.4),(0.8,0.8,0.8)):
        m=brick if col==(0.4,0.4,0.4) else light
        for it in x['items']:
            if it[0]=='l' and math.dist((it[1].x,it[1].y),(it[2].x,it[2].y))<40*FT: cv2.line(m,P(it[1]),P(it[2]),255,1)
ell=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
def clean(m,minsf=4):
    n,l,st,_=cv2.connectedComponentsWithStats(m); o=np.zeros_like(m)
    for i in range(1,n):
        if st[i,4]>=minsf*FP*FP: o[l==i]=255
    return o
St=clean(cv2.morphologyEx(dots,cv2.MORPH_CLOSE,ell(int(0.6*FP))))
Br=clean(cv2.morphologyEx(brick,cv2.MORPH_CLOSE,ell(int(0.5*FP))))
Lt=clean(cv2.morphologyEx(light,cv2.MORPH_CLOSE,ell(int(0.5*FP))))
nw=cv2.bitwise_not(glass); St&=nw; Br&=nw&cv2.bitwise_not(St); Lt&=nw&cv2.bitwise_not(St|Br)
res={}
for b in a.bands.split(','):
    nm,rg=b.split(':'); y0,y1=[int(float(v)*S) for v in rg.split('-')]
    res[nm]={k:round(int((m[y0:y1]>0).sum())/FP**2) for k,m in dict(stucco=St,brick=Br,light_hatch=Lt,glass=glass).items()}
print(json.dumps(res)); json.dump(res,open(os.path.join(a.out,f'elev_p{a.page}.json'),'w'),indent=1)
vis=np.full((H,W,3),255,np.uint8); vis[Lt>0]=(120,200,120); vis[Br>0]=(90,140,230); vis[St>0]=(230,120,120); vis[glass>0]=(60,60,60)
cv2.imwrite(os.path.join(a.out,f'elev_p{a.page}.png'),vis)
print('check the PNG: orange brick, purple stucco, green lighter brick, dark glass (BGR colors)')
```

### kit/faces.py
```python
"""Polygonize all thin linework on a sheet and draw the faces (numbered, with SF) over a clip of the sheet.
Usage: python3 faces.py plans.pdf PAGE x0,y0,x1,y1 out.png [--pt-per-ft 13.5] [--min-sf 8] [--json faces.json]
Used for roof planes, patios and unfinished basement areas drawn in single lines (Red Horse preliminary sets)."""
import argparse, math, json, pickle
import pymupdf as f
from shapely.geometry import LineString, Point
from shapely.ops import unary_union, polygonize
from PIL import Image, ImageDraw
ap=argparse.ArgumentParser(); ap.add_argument('pdf'); ap.add_argument('page',type=int); ap.add_argument('clip'); ap.add_argument('out')
ap.add_argument('--pt-per-ft',type=float,default=13.5); ap.add_argument('--min-sf',type=float,default=8); ap.add_argument('--ext',type=float,default=0.6)
ap.add_argument('--json',default=None)
a=ap.parse_args(); FT=a.pt_per_ft
x0,y0,x1,y1=[float(v) for v in a.clip.split(',')]
d=f.open(a.pdf); p=d[a.page-1]; segs=[]
for x in p.get_drawings():
    if x['type'] not in ('s','fs'): continue
    for it in x['items']:
        if it[0]=='l':
            A,B=it[1],it[2]; L=math.dist((A.x,A.y),(B.x,B.y))
            if L<0.5: continue
            if max(A.x,B.x)<x0 or min(A.x,B.x)>x1 or max(A.y,B.y)<y0 or min(A.y,B.y)>y1: continue
            ux,uy=(B.x-A.x)/L,(B.y-A.y)/L; e=a.ext
            segs.append(LineString([(A.x-e*ux,A.y-e*uy),(B.x+e*ux,B.y+e*uy)]))
        elif it[0]=='re':
            r=it[1]; segs.append(LineString([(r.x0,r.y0),(r.x1,r.y0),(r.x1,r.y1),(r.x0,r.y1),(r.x0,r.y0)]))
faces=[g for g in polygonize(unary_union(segs)) if g.area/FT/FT>=a.min_sf]
faces.sort(key=lambda g:(round(g.centroid.y/40),g.centroid.x))
S=2; pix=p.get_pixmap(matrix=f.Matrix(S,S),clip=f.Rect(x0,y0,x1,y1))
im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples).convert('RGBA'); ov=Image.new('RGBA',im.size,(0,0,0,0)); dr=ImageDraw.Draw(ov)
T=lambda cs:[((x-x0)*S,(y-y0)*S) for x,y in cs]
rows=[]
for i,g in enumerate(faces):
    col=((i*67)%200+40,(i*131)%200+40,(i*197)%200+40,70)
    dr.polygon(T(g.exterior.coords),fill=col,outline=(255,0,0,255))
    c=g.representative_point(); dr.text(((c.x-x0)*S,(c.y-y0)*S),f'{i}:{g.area/FT/FT:.0f}',fill=(0,0,0,255))
    rows.append(dict(i=i,sf=round(g.area/FT/FT,1),bounds=[round(v) for v in g.bounds],cx=round(c.x),cy=round(c.y)))
Image.alpha_composite(im,ov).convert('RGB').save(a.out)
if a.json: json.dump(rows,open(a.json,'w'),indent=1)
for r in rows: print(r)
```

### kit/takeoff_pdf.py
```python
"""Render the material takeoff PDF from takeoff.json + room_schedule.json.
Usage: python3 takeoff_pdf.py takeoff.json work/room_schedule.json "OUT.pdf" [--audience internal|sub]
internal: everything, with bid/contract comparisons; values starting with "!" print in red.
sub:      quantities only - drops every bid/contract/supplier column and uses "note_sub"/"notes_sub" text
          where given. Only the sub version may go to subcontractors.
Optional "area_reconciliation" (area sheet gross vs floor finish, auto from the schedule), "wall_tile" (rows of
{room, surface, product, measure, sf, bid, by; optional measure_sub, sf_text, count:false}, grouped and subtotaled by installing trade; plan value "auto:walltile:<by>"),
"basis_sub" and "set_label" (footer, default "stamped plans").
Optional "finish_carpentry" and "landscaping": {title, rule, rows[{group, area, item, source, measure, qty, bid; optional
source_sub, measure_sub, qty_sub}], note, note_sub}; rows print under a heading row per group, and the sub copy drops the bid column.
Optional "changes" section (permit check): rows [item, earlier, stamped, change, bid lines affected]; "!" marks changes that need a revised bid.
Plan values written "auto:floor:Hardwood" (or Carpet, Tile...), "auto:walls", "auto:ceilings" are filled from the room schedule.
Rooms of kind "unfinished" (schedule.py "unfinished": true) print in the room schedule but stay out of the finished totals."""
import argparse, json
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_RIGHT
from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle, CondPageBreak

ap = argparse.ArgumentParser()
ap.add_argument('takeoff'); ap.add_argument('schedule'); ap.add_argument('out')
ap.add_argument('--audience', choices=['internal', 'sub'], default='internal')
a = ap.parse_args()
T = json.load(open(a.takeoff)); R = json.load(open(a.schedule)); SUB = a.audience == 'sub'
NONFIN = ('garage', 'unfinished')

INK, MUTED, ACCENT = colors.HexColor('#1F2933'), colors.HexColor('#5F6B76'), colors.HexColor('#2F4A5C')
RULE, HEAD_BG, FLAG = colors.HexColor('#C9D1D8'), colors.HexColor('#E8EDF1'), colors.HexColor('#9A3412')
base = ParagraphStyle('base', fontName='Helvetica', fontSize=8.6, leading=11, textColor=INK)
body = ParagraphStyle('body', parent=base, fontSize=9.2, leading=12.6, spaceAfter=5)
small = ParagraphStyle('small', parent=base, fontSize=7.8, leading=10, textColor=MUTED)
h1 = ParagraphStyle('h1', parent=base, fontName='Helvetica-Bold', fontSize=18, leading=22, spaceAfter=2)
sub = ParagraphStyle('sub', parent=base, fontSize=10, leading=13, textColor=MUTED, spaceAfter=10)
h2 = ParagraphStyle('h2', parent=base, fontName='Helvetica-Bold', fontSize=11.5, leading=14, textColor=ACCENT, spaceBefore=12, spaceAfter=5)
cell = ParagraphStyle('cell', parent=base); cellb = ParagraphStyle('cellb', parent=base, fontName='Helvetica-Bold')
cellr = ParagraphStyle('cellr', parent=base, alignment=TA_RIGHT); cellrb = ParagraphStyle('cellrb', parent=cellr, fontName='Helvetica-Bold')
headc = ParagraphStyle('headc', parent=base, fontName='Helvetica-Bold', fontSize=8, textColor=ACCENT)
headr = ParagraphStyle('headr', parent=headc, alignment=TA_RIGHT)
esc = lambda s: str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
fmt = lambda n: f'{n:,.0f}'

def auto(v):
    if not (isinstance(v, str) and v.startswith('auto:')): return v
    k = v.split(':')
    if k[1] == 'floorall':   # like floor, but also counts rooms marked "<finish> (confirm)"
        return f"{fmt(sum(r['floor'] or 0 for r in R if r['kind'] == 'room' and r['finish'].split(' (')[0] == k[2]))} SF"
    if k[1] == "floor": return f"{fmt(sum(r['floor'] or 0 for r in R if r['kind'] == 'room' and r['finish'] == k[2]))} SF"
    if k[1] == 'walls': return f"about {fmt(round(sum(r['wall'] for r in R if r['kind'] not in NONFIN), -2))} SF"
    if k[1] == 'ceilings': return f"about {fmt(round(sum(r['ceil'] for r in R if r['kind'] not in NONFIN), -1))} SF"
    if k[1] == 'walltile':   # auto:walltile:<by>  ->  total of the wall_tile rows installed by that trade
        return f"about {fmt(round(sum(t['sf'] for t in T.get('wall_tile', {}).get('rows', []) if t.get('by') == k[2] and t.get('count', True)), -1))} SF"
    return v

GROUP_BG = colors.HexColor('#F3F5F7')
def table(header, rows, widths, right=(), bold_last=False):
    data = [[Paragraph(h, headr if i in right else headc) for i, h in enumerate(header)]]
    spans = []
    for ri, r in enumerate(rows):
        if isinstance(r, dict):   # {"group": "..."} -> a heading row across the whole table
            data.append([Paragraph(esc(r['group']), cellb)] + [''] * (len(header) - 1)); spans.append(len(data) - 1); continue
        last = bold_last and ri == len(rows) - 1; row = []
        for i, v in enumerate(r):
            v = '' if v is None else v
            if isinstance(v, (int, float)): v = fmt(v)
            v = str(v); red = v.startswith('!'); v = v.lstrip('!')
            st = (cellrb if last else cellr) if i in right else (cellb if last else cell)
            if red and not SUB: st = ParagraphStyle('f', parent=st, textColor=FLAG)
            row.append(Paragraph(esc(v), st))
        data.append(row)
    t = Table(data, colWidths=widths, repeatRows=1)
    st = [('BACKGROUND', (0, 0), (-1, 0), HEAD_BG), ('LINEBELOW', (0, 0), (-1, 0), 0.8, ACCENT),
          ('LINEBELOW', (0, 1), (-1, -1), 0.4, RULE), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
          ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
          ('LEFTPADDING', (0, 0), (-1, -1), 4), ('RIGHTPADDING', (0, 0), (-1, -1), 4)]
    if bold_last: st.append(('LINEABOVE', (0, -1), (-1, -1), 0.8, ACCENT))
    for k in spans: st += [('SPAN', (0, k), (-1, k)), ('BACKGROUND', (0, k), (-1, k), GROUP_BG)]
    t.setStyle(TableStyle(st)); return t

def grouped(key, title, first_col):
    """Itemized section grouped under heading rows: rows {group, area, item, source, measure, qty, bid; optional
    measure_sub, qty_sub, source_sub, bid}. The sub copy drops the bid column and uses the *_sub text where given."""
    sec = T[key]; out = [CondPageBreak(2.5 * inch), Paragraph(esc(sec.get('title', title)), h2)]
    if sec.get('rule'): out += [Paragraph(esc(sec.get('rule_sub', sec['rule']) if SUB else sec['rule']), small), Spacer(1, 4)]
    rows = []
    for g in dict.fromkeys(t.get('group', '') for t in sec['rows']):
        if g: rows.append({'group': g})
        for t in [t for t in sec['rows'] if t.get('group', '') == g]:
            pick = lambda k: t.get(k + '_sub', t.get(k, '')) if SUB else t.get(k, '')
            r = [t.get('area', ''), t['item'], pick('source'), pick('measure'), pick('qty')]
            rows.append(r if SUB else r + [t.get('bid', '')])
    if SUB:
        out.append(table([first_col, 'Item', 'Selection / source', 'How measured', 'Quantity'], rows,
                         [0.9 * inch, 1.15 * inch, 1.4 * inch, W - 4.55 * inch, 1.1 * inch]))
    else:
        out.append(table([first_col, 'Item', 'Selection / source', 'How measured', 'Quantity', 'Bid assumed'], rows,
                         [0.8 * inch, 1.0 * inch, 1.15 * inch, W - 5.25 * inch, 0.95 * inch, 1.35 * inch]))
    if note(sec): out += [Spacer(1, 4), note(sec)]
    return out

def note(sec):
    n = sec.get('note_sub', sec.get('note')) if SUB else sec.get('note')
    return Paragraph(esc(n), small) if n else None

def footer(canv, doc):
    canv.saveState(); w, _ = letter
    canv.setStrokeColor(RULE); canv.setLineWidth(0.5); canv.line(0.6 * inch, 0.55 * inch, w - 0.6 * inch, 0.55 * inch)
    canv.setFont('Helvetica', 7.5); canv.setFillColor(MUTED)
    canv.drawString(0.6 * inch, 0.38 * inch, f"{T['job']}  |  Material takeoff from the {T.get('set_label', 'stamped plans')}  |  {T['date']}" + ('' if SUB else '  |  INTERNAL'))
    canv.drawRightString(w - 0.6 * inch, 0.38 * inch, f'Page {doc.page}'); canv.restoreState()

doc = BaseDocTemplate(a.out, pagesize=letter, leftMargin=0.6 * inch, rightMargin=0.6 * inch, topMargin=0.6 * inch, bottomMargin=0.75 * inch,
                      title=f"{T['job']} - Material Takeoff", author=T.get('builder') or 'Cornerstake HQ', subject='Plan quantities for Exhibit A scopes')
doc.addPageTemplates([PageTemplate(id='p', frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height)], onPage=footer)])
W = doc.width; S = []
S += [Paragraph(esc(f"{T['job']} - Material Takeoff"), h1),
      Paragraph(esc(T.get('subtitle', 'Plan quantities for the Exhibit A scopes') + f"  |  Measured {T['date']}"), sub),
      Paragraph(esc(T.get('basis_sub', T['basis']) if SUB else T['basis']), body)]
if not SUB: S.append(Paragraph('Quantities in <font color="#9A3412">this color</font> differ from what the bid or contract on file assumed.', small))

if 'changes' in T:   # permit-check pass: what moved between the earlier plan set and the stamped set
    ch = T['changes']; S.append(Paragraph(esc(ch.get('title', 'Changes since the earlier plan set')), h2))
    if SUB:
        S.append(table(['Item', 'Earlier set', 'Stamped set', 'Change'], [r[:4] for r in ch['rows']],
                       [W - 4.2 * inch, 1.4 * inch, 1.4 * inch, 1.4 * inch]))
    else:
        S.append(table(['Item', 'Earlier set', 'Stamped set', 'Change', 'Bid lines affected'], ch['rows'],
                       [W - 5.6 * inch, 1.15 * inch, 1.15 * inch, 1.0 * inch, 2.3 * inch]))
    if note(ch): S += [Spacer(1, 4), note(ch)]

if 'building_areas' in T:
    b = T['building_areas']; S.append(Paragraph(esc(b['title']), h2))
    S.append(table(['Level', 'Area sheet SF', 'Measured', 'Note'], b['rows'], [1.6 * inch, 0.95 * inch, 1.35 * inch, W - 3.9 * inch], right=(1,)))
    if note(b): S += [Spacer(1, 4), note(b)]

if 'area_reconciliation' in T:   # why the floor-finish total runs below the area sheet: walls/chases + stair openings
    ar = T['area_reconciliation']; S.append(Paragraph(esc(ar.get('title', 'Area sheet vs. floor-finish area')), h2))
    rows, tot = [], [0, 0, 0, 0]
    for lv in ar['levels']:
        kinds = ('room', 'garage') if lv.get('include_garage') else ('room',)
        fl = sum(r['floor'] or 0 for r in R if r['level'] == lv['name'] and r['kind'] in kinds)
        st = sum(r.get('stair_sf', 0) for r in R if r['level'] == lv['name'] and r['kind'] == 'room')
        v = [lv['sheet'], lv['sheet'] - fl - st, st, fl]; tot = [a + b for a, b in zip(tot, v)]
        rows.append([lv.get('label', lv['name'])] + v)
    rows.append([ar.get('total_label', 'Total (garage excluded)')] + tot)
    S.append(table(['Level', 'Area sheet SF (gross, to outside of walls)', 'Walls and chases', 'Stair openings', 'Floor-finish SF (inside walls)'],
                   rows, [W - 5.2 * inch, 1.6 * inch, 1.1 * inch, 1.0 * inch, 1.5 * inch], right=(1, 2, 3, 4), bold_last=True))
    if note(ar): S += [Spacer(1, 4), note(ar)]

if 'finish_totals' in T:
    S.append(Paragraph(esc(T.get('finish_totals_title', 'Interior finish totals')), h2))
    if SUB:
        rows = [[f['item'], auto(f['plan']), f.get('notes_sub', f.get('notes', ''))] for f in T['finish_totals']]
        S.append(table(['Item', 'Plan quantity', 'Notes'], rows, [1.4 * inch, 1.6 * inch, W - 3.0 * inch]))
    else:
        rows = [[f['item'], auto(f['plan']), f.get('bid', ''), f.get('notes', '')] for f in T['finish_totals']]
        S.append(table(['Item', 'Plan quantity', 'Bid assumed', 'Notes'], rows, [1.25 * inch, 1.3 * inch, 1.75 * inch, W - 4.3 * inch]))
    if T.get('finish_totals_note'): S += [Spacer(1, 4), Paragraph(esc(T['finish_totals_note']), small)]

if 'wall_tile' in T:   # wall tile and backsplash by surface, grouped by the trade that installs it
    wt = T['wall_tile']; S += [CondPageBreak(2.5 * inch), Paragraph(esc(wt.get('title', 'Wall tile and backsplashes')), h2)]
    if wt.get('rule'): S += [Paragraph(esc(wt['rule']), small), Spacer(1, 4)]
    rows = []
    for by in dict.fromkeys(t.get('by', '') for t in wt['rows']):
        grp = [t for t in wt['rows'] if t.get('by', '') == by]
        for t in grp:
            r = [t['room'], t['surface'], t['product'], t.get('measure_sub', t['measure']) if SUB else t['measure'], t.get('sf_text', round(t['sf']))]
            rows.append(r if SUB else r + [t.get('bid', '')])
        sub_row = ['', '', '', f'Subtotal, {by.lower()}', round(sum(t['sf'] for t in grp if t.get('count', True)))]
        rows.append(sub_row if SUB else sub_row + [''])
    if SUB:
        S.append(table(['Room', 'Surface', 'Product', 'How measured', 'SF'], rows,
                       [1.0 * inch, 1.15 * inch, 1.55 * inch, W - 4.35 * inch, 0.65 * inch], right=(4,)))
    else:
        S.append(table(['Room', 'Surface', 'Product', 'How measured', 'SF', 'Bids assumed'], rows,
                       [0.85 * inch, 1.0 * inch, 1.25 * inch, W - 5.3 * inch, 0.5 * inch, 1.7 * inch], right=(4,)))
    if note(wt): S += [Spacer(1, 4), note(wt)]

if 'finish_carpentry' in T:   # trim walls, fireplace, built-ins and closets (finish schedule + renderings + plan casework)
    S += grouped('finish_carpentry', 'Finish carpentry: trim walls, fireplace, built-ins and closets', 'Room')
if 'casework' in T:   # prelim pass: cabinets and countertops scaled from the plans
    S += grouped('casework', 'Cabinets and countertops', 'Room')
if 'fixtures' in T:   # prelim pass: plumbing fixtures, lighting, appliances, HVAC, glass
    S += grouped('fixtures', 'Fixtures, lighting, appliances and HVAC', 'Room')

rs = T.get('rooms', {}); S += [CondPageBreak(3 * inch), Paragraph(esc(rs.get('title', 'Room schedule')), h2)]
if note(rs): S += [note(rs), Spacer(1, 4)]
rows = [[r['level'], r['name'], r['finish'], '-' if r['floor'] is None else r['floor'], r['wall'], r['ceil']] for r in R]
nz = [r for r in R if r['kind'] not in NONFIN]
rows.append(['', 'Total, finished rooms inside walls (garage and unfinished excluded)', '', sum(r['floor'] or 0 for r in nz), sum(r['wall'] for r in nz), sum(r['ceil'] for r in nz)])
S.append(table(['Level', 'Room', 'Floor finish', 'Floor-finish SF', 'Wall SF', 'Ceiling SF'], rows,
               [0.75 * inch, W - 4.25 * inch, 1.25 * inch, 0.75 * inch, 0.75 * inch, 0.75 * inch], right=(3, 4, 5), bold_last=True))

if 'windows' in T:
    w = T['windows']; S += [CondPageBreak(3 * inch), Paragraph(esc(w['title']), h2)]
    rows = [list(r) for r in w['rows']]
    rows.append(['Windows subtotal', '', w.get('subtotal_label', ''), sum(r[3] for r in w['rows']), sum(r[4] for r in w['rows'])])
    S.append(table(w.get('header', ['Marks', 'Size (W x H)', 'Type', 'Count', 'Opening SF']), rows,
                   [1.75 * inch, 1.1 * inch, W - 4.25 * inch, 0.6 * inch, 0.8 * inch], right=(3, 4), bold_last=True))
    if 'doors' in T:
        dd = T['doors']; S.append(Spacer(1, 6))
        if dd.get('title'): S.append(Paragraph(esc(dd['title']), cellb)); S.append(Spacer(1, 3))
        if SUB:
            rows = [r[:5] for r in dd['rows']] + [['Subtotal', '', '', sum(r[3] for r in dd['rows']), sum(r[4] for r in dd['rows'])]]
            S.append(table(['Marks', 'Size (W x H)', 'Type', 'Count', 'Opening SF'], rows,
                           [1.0 * inch, 1.35 * inch, W - 3.75 * inch, 0.6 * inch, 0.8 * inch], right=(3, 4), bold_last=True))
        else:
            rows = [list(r) for r in dd['rows']] + [['Subtotal', '', '', sum(r[3] for r in dd['rows']), sum(r[4] for r in dd['rows']), '']]
            S.append(table(['Marks', 'Size (W x H)', 'Type', 'Count', 'Opening SF', 'Supplier on file'], rows,
                           [0.75 * inch, 1.25 * inch, W - 5.0 * inch, 0.6 * inch, 0.8 * inch, 1.6 * inch], right=(3, 4), bold_last=True))
    if note(w): S += [Spacer(1, 4), note(w)]

if 'interior_doors' in T:
    idr = T['interior_doors']; S += [CondPageBreak(2 * inch), Paragraph(esc(idr['title']), h2)]
    S.append(table(['Level', 'Tag', 'Size (W x H)', 'Type', 'Count'], idr['rows'] + [['', '', '', 'Total', sum(r[4] for r in idr['rows'])]],
                   [0.9 * inch, 0.8 * inch, 1.1 * inch, W - 3.6 * inch, 0.8 * inch], right=(4,), bold_last=True))
    if note(idr): S += [Spacer(1, 4), note(idr)]

if 'exterior' in T:
    e = T['exterior']; S += [CondPageBreak(2.2 * inch), Paragraph(esc(e['title']), h2)]
    rows = [list(r) for r in e['rows']] + ([e['total']] if 'total' in e else [])
    S.append(table(e.get('header', ['Elevation', 'Stucco SF', 'Stone SF', 'Vertical siding SF', 'Glass SF']), rows,
                   [W - 4.6 * inch, 0.95 * inch, 0.95 * inch, 1.35 * inch, 0.95 * inch], right=(1, 2, 3, 4), bold_last='total' in e))
    if note(e): S += [Spacer(1, 4), note(e)]

if 'roof' in T:
    rf = T['roof']; S += [CondPageBreak(2.6 * inch), Paragraph(esc(rf['title']), h2)]
    S.append(table(['Roof', 'Plan SF', 'Actual SF', 'Notes'], rf['rows'], [1.9 * inch, 0.8 * inch, 1.35 * inch, W - 4.05 * inch], right=(1, 2)))
    if note(rf): S += [Spacer(1, 4), note(rf)]

if 'rough' in T:
    rg = T['rough']; S.append(CondPageBreak(3 * inch))
    if SUB:
        S.append(Paragraph('Rough-trade plan quantities', h2))
        S.append(table(['Trade', 'Item', 'Plan quantity', 'Source'], [[r[0], r[1], r[2], r[4]] for r in rg['rows']],
                       [0.9 * inch, W - 4.4 * inch, 2.4 * inch, 1.1 * inch]))
    else:
        S.append(Paragraph(esc(rg.get('title', 'Rough-trade quantities: plan vs. contract')), h2))
        S.append(table(['Trade', 'Item', 'Plan quantity', 'Contract / bid', 'Source'], rg['rows'],
                       [0.8 * inch, W - 4.8 * inch, 1.55 * inch, 1.6 * inch, 0.85 * inch]))
    if note(rg): S += [Spacer(1, 4), note(rg)]

if 'landscaping' in T:   # landscape concept quantities (lawn, planting, walls, trees, irrigation) registered to the site plan
    S += grouped('landscaping', 'Landscaping', 'Area')

if 'options' in T:   # prelim pass: alternates to the standard and their quantity deltas
    op = T['options']; S += [CondPageBreak(2 * inch), Paragraph(esc(op.get('title', 'Options')), h2)]
    S.append(table(['Option', 'Change from the standard'], op['rows'], [1.9 * inch, W - 1.9 * inch]))

if 'estimate_lines' in T and not SUB:   # prelim pass: quantity per Estimates line vs the job's current Estimates quantity (internal only)
    el = T['estimate_lines']; S += [CondPageBreak(2.5 * inch), Paragraph(esc(el.get('title', 'Early budget quantities')), h2)]
    if el.get('note'): S += [Paragraph(esc(el['note']), small), Spacer(1, 4)]
    S.append(table(['Category', 'Estimates line', 'Unit', 'Prelim qty', 'Current qty', 'Basis'], el['rows'],
                   [1.05 * inch, 1.85 * inch, 0.45 * inch, 0.75 * inch, 0.75 * inch, W - 4.85 * inch], right=(3, 4)))

if T.get('method'):
    S += [CondPageBreak(1.6 * inch), Paragraph('How this was measured', h2)] + [Paragraph('- ' + esc(m), body) for m in T['method']]
doc.build(S); print('wrote', a.out, f'({a.audience})')
```