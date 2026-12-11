# Prelim budget takeoff method

Cornerstake HQ's early-budget method, used for every builder. Copied 12/11/26 from Lux Builders' method and made builder-neutral. Loaded by tasks/takeoff_runs.md for Rough passes on Preliminary or Revised sets of Estimating jobs, after methods/material-takeoff.md.

**Read this first. It overrides anything below that disagrees.**
- Everything in the "Read this first" block of methods/material-takeoff.md applies here.
- **The prelim standards JSON below is the Cornerstake default set** (it started as Lux Builders' v1 draft). Before running, read BASE > Builder Standards (tblnoHSLPSKdu6vzo) and change every value in the JSON that the builder has its own standard for; record each change and each default left in place in Takeoff Notes. Save the JSON actually used with the run's files.
- "Open calls" below are questions for the builder's reviewer, not for any named person. List the ones still open in Takeoff Notes.
- Never write to the Estimates table from a cloud run. Quantities go in the files and the PDF; a person applies them.


Turns a preliminary plan set into early budget quantities before any selections exist. It measures the plans with the **methods/material-takeoff.md** kit (load that skill first), then assumes finishes, fixtures and allowances from the **default prelim standards** below, and maps every quantity to the job's Estimates lines. Built on Renegade Lot 3 (10/25/26), the first Red Horse Architecture job.

## What it produces
- `<job> - Prelim Budget Takeoff (internal).pdf`: the rough-pass sections plus assumed finish totals, wall tile and backsplashes, finish carpentry (fireplaces, built-ins, closets, trim, doors), cabinets and countertops, fixtures/lighting/appliances/HVAC, a landscaping allowance, options (deltas from the standard), and the early-budget table: each Estimates line with the prelim quantity next to today's Estimates quantity (red when blank or more than 25% off). Internal only.
- `<job> - Prelim Budget Takeoff (subs).pdf`: same quantities, no bid or Estimates columns.
- `work/estimate_quantities.json`: one row per Estimates line with the Estimates record id, prelim quantity, basis and current quantity - the input for writing quantities back.

## Ground rules
- Quantities only. Never change Estimates unit prices; they are the builder's.
- Every assumed finish is labeled "(std)"; the Finish Schedule replaces it at the finish pass (methods/material-takeoff.md). The Finish Schedule always has the final say on tile.
- All default rules from methods/material-takeoff.md still apply: wall tile rule, closet standard, no crown molding, slab backsplash to the countertop company and tile to the tile installer, stucco by the stucco sub, painters paint stair risers, finish carpentry installs cabinets, hardware and built-ins, default standard sod.
- The standards are **v1 draft (10/25/26)** until the builder confirms the open calls below; when one changes, edit the standards JSON here and re-run.
- Don't write to the Estimates table until the builder's reviewer says to. Then: Quantity only, on the matched record ids, with the basis in Notes.
- Read the soils letter (`<job>/Letters/`) on every job: it sets the foundation system, the basement floor type, drains and landscaping limits (Lot 3: drilled friction piers, structurally supported basement floor, xeriscape).

## Open calls for the builder (v1 picks shown first)
1. Primary bedroom floor: hardwood (Elderberry) vs carpet (Dexter).
2. Basement living floor: LVP (Template "Lower Level Flooring (LVP)") vs carpet (Elderberry and Dexter).
3. Kitchen/butler's backsplash: porcelain slab by the countertop company (Elderberry) vs tile.
4. Fireplace surround: stone floor to ceiling (Elderberry 10/23) vs tile or plaster.
5. Landscape allowance split (35% sod / 35% beds with drip / 30% native) inside a 15 ft band around the house and terraces.
6. Lighting: 1 recessed can per 50 SF of finished floor (Elderberry ratio); washer/dryer not included.

## 1. Gather
Same as methods/material-takeoff.md step 1 (Job Name record, Plan Set, Architectural Plans file, the job's Dropbox folder in Dropbox). Also:
- Soils letter in `<job>/Letters/` (read with Dropbox `get_file_content`).
- The job's Estimates lines: Estimates `tblhBvgVQhQ1gLHLi` filtered on Job Name `fldWGhtO8bjUH3X0d` contains the job name. Fields: Estimate Line item `fld5jzyQLwm5ipf8q`, Description `fldIgxEeW9Q35zhFd`, Construction Catagory `fld9BWx4dBSGf8G3e`, Budget Description `fldNOryh017XaLDNb`, Unit Type `fldfS2ClFxuY12gsn`, Unit Price `fldA9swhxmm0788cR`, Quanity `fld9RL22KpoS0Kg83`, Estimate Budget `fldF4XIWGPsBKqk0n`, Fixed Bid Type `fld2N9l0iwOV9Hfe1`, Notes `fldQPAVooNAzypvZe`. The result is large: save it and write `work/<job>_estimates.json` as a list of `{id, line, desc, cat, budget, unit, price, qty, est, bidtype, notes}` (single-select values by name).
- Heads-up: on Lot 3 (10/25/26) many Estimates lines had descriptions that don't fit their price and quantity (e.g. "Sub panel" 3.5 x 5,800, "Roofing - crickets" $650 x 60 SQ). The comparison table makes that visible; don't try to fix prices.

## 2. Measure (methods/material-takeoff.md steps 2-6)
Run the takeoff kit: rooms, schedule, windows/doors, exterior, roof, rough trades -> `work/takeoff.json` and `work/room_schedule.json`. Use the script versions in **Scripts** below for `rooms.py`, `schedule.py` and `takeoff_pdf.py`: they are supersets of the kit's copies (new options only) and add the room `type`, the `unfinished` room kind and the prelim sections. Preliminary sets usually lack sections, schedules, structural and civil: assume ceiling heights from the elevations and say so; mark the rest TBD.

Room types: give every kept room rule in `job_config.json` a `type`:
`living`, `living_closet`, `primary_bedroom`, `primary_closet`, `bedroom`, `bedroom_closet`, `bath`, `powder`, `toilet`, `laundry`, `mud`, `gym`, `mech`, `garage`. Unfinished rooms outside the area sheet (a mechanical room drawn in single lines) get `"unfinished": true`. Re-run `schedule.py`; no room may be left without a type.

## 3. prelim_inputs.json (job measurements)
Measure these from the plans and write `work/prelim_inputs.json`; every list entry carries a `src`. The Lot 3 file (`Renegade Subdivision - Lot #3/Bids & Proposals/Takeoff/2026-10-25 Prelim - prelim_inputs.json`) is the worked example.
- `showers` [{room, wall_lf (solid walls, glass side excluded), ceil_ft, floor_sf}], `tub_showers` [{room, alcove [w,d], ceil_ft}], `freestanding_tubs`, `alcove_tubs`
- `vanity_walls` (primary vanity wall, LF from the vanity label), `powder_accent_walls` (sink wall LF)
- `backsplashes` [{room, lf, ceil_ft, less_sf (windows), by: slab|tile}] - kitchen and butler's pantry = slab, wet bar = tile
- `counters` [{room, lf, depth: counter|island|vanity}] - perimeter runs less the range; island length; vanity LF from the plan labels
- `cabinets` [{room, item, lf}] - base, uppers (allowance), island, tall/panels, laundry, wet bar, vanities
- `closets` [{room, kind: standard|linen|primary, run_lf, island_lf?}] - reach-in = width; walk-in = walls less the door and 2 ft per inside corner; pantry/linen/storage = linen
- `fireplaces` [{room, face_lf, ceil_ft}] - all exposed faces of a freestanding box; chimney count vs plan count goes in `fireplace_note`
- `mud_builtins` [{item, lf}], `mud_builtin_sets`, `feature_walls`
- `stairs`, `stair_treads`, `stair_risers`, `stair_note`, `interior_rail_lf`, `exterior_rail_lf`
- doors from the plan tags: `doors_prehung` (singles less barn/pocket + bifold pairs as 1), `doors_barn`, `doors_pocket`, `door_hardware_sets`, `door_leaves_by_height` {"8": n, "6.67": n}, `ext_doors_standard`, `ext_doors_glass`, `sliders`, `garage_doors`, `egress`
- `window_units` and `window_note` (no schedule: glass panes on the elevations less door panels, mulled into units)
- counts: `toilets`, `lavs`, `powder_lavs`, `bar_sinks`, `laundries`, `laundry_sinks`, `undercab_runs`, `hvac_systems`, `shower_bench_sf`, `fan_rooms`, `chandelier_rooms`
- rough-pass numbers reused for the Estimates map: `stone_sf`, `stucco_sf`, `siding_sf`, `wall_gross_sf`, `wall_insul_sf`, `ceiling_insul_sf`, `basement_floor_sf`, `garage_slab_sf`, `flatwork_sf`, `vapor_sf`, `dampproof_sf`, `foundation_lf`, `framing_sf`, `basement_finished_sf`, `garage_outer_sf`, `deck_sf`, `roof_metal_sq`, `roof_lowslope_sq`, `roof_shingle_sq`, `gutter_lf`, `coping_lf`, `fascia_lf`, `base_lf`
- `site` {lot_sf, house_terraces_sf, drive_sf, band_sf (15 ft band around house + terraces, from the plan outline), drive_shoulder_sf, soils_note}
- `options` [{option, change}] - deltas from the standard (optional rooms such as "den or bedroom 3", the open calls above, vaults the elevations suggest)
- optional per-job wording (11/12/26): `notes` {hardwood, lvp, carpet, tile, rubber, wall_tile, slab, walls, ceilings, garage, fans, undercab, hood, fireplaces} replaces the generated note on that row; `hvac_note` (where each FAU sits), `appliance_note` (range and refrigerator sizes), `interior_rail_note`, `fireplace_note` + `fireplace_check` (the fireplace-count row appears only when the note is set), `feature_wall_room`, `outdoor_kitchen: true` (adds the outdoor kitchen rows), `src` on `mud_builtins` and `cabinets`, and `site.src`. Everything else (rooms by finish, garage areas, ceiling heights by level, smoke/CO counts, closet packages, chandelier rooms) is computed from the room schedule and job_config, so no job's wording carries into the next.

## 4. Run and check
```
cd kit
python3 prelim.py --work ../work --standards prelim_standards.json --estimates ../work/<job>_estimates.json
python3 takeoff_pdf.py ../work/takeoff.json ../work/room_schedule.json "../work/<job> - Prelim Budget Takeoff (internal).pdf"
python3 takeoff_pdf.py ../work/takeoff.json ../work/room_schedule.json "../work/<job> - Prelim Budget Takeoff (subs).pdf" --audience sub
```
Keep a copy of the rough `takeoff.json` before running (prelim.py rewrites it); re-run from that copy. prelim.py stops on a room type with no floor standard. Check: every Estimates line in the standards matched a record (it prints the misses); render the pages and look; grep the sub PDF text for `$`, bidder names and "Estimates" - no hits.

## 5. Deliver
Same as methods/material-takeoff.md step 9: send the internal PDF; commit both PDFs plus `job_config.json`, `room_schedule.json`, `takeoff.json`, `prelim_inputs.json`, `estimate_quantities.json` and the standards JSON used (prefix `YYYY-MM-DD Prelim - `) to `<job>/Bids & Proposals/Takeoff/`; attach the PDFs to Material Takeoff / Material Takeoff - Subs with a Dropbox temporary link (replaces the field); Takeoff Status = Needs Review, Takeoff Pass = Rough, Rough Takeoff Date; Takeoff Notes newest first with the standards version, the open calls, the options and how many Estimates lines are off.

## 6. Write the Estimates quantities (only after the builder approves)
From `work/estimate_quantities.json`, update Estimates (50 records per call): `fld9RL22KpoS0Kg83` (Quanity) = `prelim_qty`; `fldQPAVooNAzypvZe` (Notes) = `Prelim takeoff <date>: <basis> (was <current_qty>)`. Leave Unit Price, Description and Unit Type alone. Report lines whose unit type doesn't fit the quantity (e.g. "Garage slab" is Units but the quantity is SF) instead of changing them.

## Red Horse Architecture (calibrated 10/25/26 on Renegade Lot 3)
- PDFium print with no CAD layers; every page is stored rotated 270 degrees. Make an un-rotated copy first (`page.set_rotation(0)` on each page, save as plans0.pdf) and measure that, so drawings and text share one coordinate space.
- Scale 3/16" = 1'-0" = **13.5 pt per ft** (site plan 3/32" = 6.75).
- Walls: thin black faces with a diagonal hatch drawn in a 0.25-gray pen; exterior walls also carry a heavy black filled outline. Door swings are solid curves split into two 45-degree pieces in separate drawings; double doors meet at a cusp.
- rooms.py: `--wall-hatch 0.25,0.25,0.25 --wall-fill 0,0,0 --wall-face-color 0,0,0 --skip-widths 9 --pt-per-ft 13.5 --close-ft 0.9 --chain-arcs`
- Manual closures still needed at optional dashed walls (den/bedroom 3), bifold closets and pocket-door pockets.
- Room tags are plain words (no numbers): match rooms by `index`. Area labels per level ("1425 SF") are on each plan; the main-floor label excludes the garage.
- Unfinished basement areas (mechanical, crawl, slab on grade) and outdoor areas are single lines: measure with `faces.py` (polygonize) and pick the face that contains the label word.
- The 2nd-floor sheet shows the first-floor roof planes: `faces.py` on it gives the roof planes; pitches from diagonal lines on the elevations (12 x tan of the slope angle). Upper roofs not drawn in plan: fascia length x slope length from the elevations.
- Elevations: `elev_rh.py` (stone = short/angled strokes of the 0.5/0.75/0.35 gray pens; siding = those pens' strokes running the elevation's vertical and 1.25 ft or longer; glass = the closed face around each 0.25-gray glass tick). Standing-seam roof seen edge-on reads as siding: drop it with `--drop-siding` boxes after looking at the PNG. Unhatched wall areas: check the renderings (A-7/A-8 are rendered elevations).
- No window schedule in preliminary sets; door tags are text except some large sliders drawn as graphics (read them off the plan).

## Default prelim standards v1 (save as kit/prelim_standards.json)
```json
{
 "version": "default prelim standards v1 (draft 10/25/26 - builder to confirm)",
 "sources": "Template job Finish Schedule rows (10/9/26 rebuild), Elderberry finish takeoff rev4 (10/24/26), Dexter rough takeoff (10/24/26), Scope Library standards, and stated house rules (wall tile, closets, no crown, sod, trade splits).",
 "floor": {
  "_doc": "Floor finish by room type; a level name (e.g. Basement) overrides the default. Room types are set per room in job_config (rule 'type').",
  "living": {"default": "Hardwood", "Basement": "LVP"},
  "living_closet": {"default": "Hardwood", "Basement": "LVP"},
  "primary_bedroom": {"default": "Hardwood"},
  "primary_closet": {"default": "Carpet"},
  "bedroom": {"default": "Carpet"},
  "bedroom_closet": {"default": "Carpet"},
  "bath": {"default": "Tile"},
  "powder": {"default": "Tile"},
  "toilet": {"default": "Tile"},
  "laundry": {"default": "Tile"},
  "mud": {"default": "Tile"},
  "gym": {"default": "Rubber"},
  "mech": {"default": "Unfinished"},
  "garage": {"default": "Concrete"}
 },
 "floor_why": {
  "living": "Template 'Whole House - Hardwood Flooring'; Elderberry and Dexter main floors. Basement living is LVP per the Template 'Lower Level Flooring (LVP)' row (Elderberry and Dexter used carpet - option).",
  "primary_bedroom": "Elderberry (latest finish pass). Dexter used carpet - option.",
  "bedroom": "Template 'Bedrooms - Carpet'; Elderberry and Dexter.",
  "primary_closet": "Carpet on Elderberry and Dexter.",
  "bath": "Template floor tile rows for every bath, powder, laundry and mud room.",
  "gym": "Template 'Gym - Rubber Gym Floor'; Dexter."
 },
 "heights": {
  "counter_ft": 3.0,
  "vanity_top_ft": 2.6,
  "tub_rim_ft": 1.33,
  "counter_depth_ft": 2.08,
  "island_depth_ft": 4.0,
  "vanity_depth_ft": 1.83
 },
 "wall_tile": {
  "rule": "default rule: shower and tub walls from the pan or tub to the ceiling; accent walls floor to ceiling; backsplashes counter to ceiling. Windows deducted; mirrors, hoods and fixtures not.",
  "standard_surfaces": ["Every shower: all solid walls pan to ceiling + the shower floor (tile installer).", "Tub-shower alcove: three walls, tub rim to ceiling (tile installer).", "Freestanding tub: no wall tile.", "Primary vanity wall: vanity top to ceiling (Elderberry) (tile installer).", "Powder: sink wall accent tile floor to ceiling (Template 'Powder - Accent Wall Tile') (tile installer).", "Kitchen and butler's pantry backsplash: counter to ceiling, porcelain slab by the countertop company (Elderberry).", "Wet bar backsplash: counter to ceiling, tile by the tile installer (Template 'Bar - Backsplash').", "Laundry and other vanities: 4 in. splash with the top only."]
 },
 "closets": {
  "rule": "Every closet: 2 shelves and 2 rods per LF of run (mix of long and double hang). Pantry and linen/storage closets: 5 shelves. Primary closet adds a drawer bank, a shoe unit and a 5-shelf tower (3'-0\" each unless designed), plus any island on the plan.",
  "reach_in_run": "closet width",
  "walk_in_run": "back wall + side walls, less the door and 2 ft per inside corner"
 },
 "fireplace": {
  "surround": "Floor to ceiling, stone by the mason (Elderberry 10/23 decision); all exposed faces of a freestanding box.",
  "mantel": "Floating mantel, width of the face",
  "unit": "Heat & Glo Cosmo 42 clean-face (Elderberry)"
 },
 "trim": {
  "base": "1x5 S4S (Elderberry QXO '603')",
  "crown": "None - no crown by default",
  "door_style": "1-panel Shaker; 8'-0\" on 10 ft floors, 6'-8\" elsewhere",
  "casing_lf_per_side": {"8": 19, "6.67": 16.5},
  "feature_wall_allowance_sf": 200
 },
 "lighting": {
  "sf_per_can": 50,
  "island_pendant_lf": 4,
  "chandeliers": ["dining", "entry", "stair"],
  "fans": "primary + each bedroom/den",
  "exterior_per_door": 1,
  "garage_exterior": 2,
  "smoke": "1 per bedroom/den + 1 per level",
  "co": "1 per level + 1 by the garage door"
 },
 "plumbing": {"water_heater": 1, "hose_bibs": 3, "lav_faucet_per_sink": 1, "valve_per_shower_or_tub": 1},
 "appliances": ["Range or cooktop + oven (per plan size)", "Hood (make-up air if over 400 CFM)", "Refrigerator (columns if the plan shows them)", "Dishwasher", "Microwave drawer", "Beverage fridge at each wet bar", "Outdoor kitchen: grill + undercounter fridge (allowance) when shown", "Washer/dryer: not included (confirm per job)"],
 "hvac": {
  "bath_fan_per": ["bath", "powder", "toilet", "laundry"],
  "systems": "1 per FAU shown (FAU 1 in mechanical if not labeled)",
  "radon": 1
 },
 "landscape": {
  "band_ft": 15,
  "drive_shoulder_ft": 5,
  "split": {"sod": 0.35, "beds_drip": 0.35, "native_seed": 0.3},
  "trees_per_1000_sf": 1.0,
  "sod_edge_lf_per_sf": 0.12,
  "note": "Allowance until a landscape concept exists. default standard sod; keep irrigated sod 5 ft off the foundation where the soils report asks."
 },
 "estimate_lines": [
  {"d": "New hardwood", "u": "SF", "q": "floor:Hardwood+floor:LVP", "b": "Hardwood + LVP (Template maps lower-level LVP to the Hardwood line)"},
  {"d": "Refinish hardwood", "u": "SF", "q": "0", "b": "New construction"},
  {"d": "Carpet - labor & materials", "u": "SF", "q": "floor:Carpet", "b": "Carpeted rooms incl. closets"},
  {"d": "Rubber gym floor ", "u": "SF", "q": "floor:Rubber", "b": "Gym"},
  {"d": "Wood stair treads ", "u": "Units", "q": "in:stair_treads", "b": "Treads, all stairs"},
  {"d": "Flooring protection", "u": "SF", "q": "floor:Hardwood+floor:LVP", "b": "Protect hardwood/LVP"},
  {"d": "Tile - labor", "u": "SF", "q": "tile:floor+tile:installer", "b": "Floor tile + installer wall tile"},
  {"d": "Tile - materials", "u": "SF", "q": "tile:floor+tile:installer", "b": "Net, before overage"},
  {"d": "Tile - backsplash materials ", "u": "SF", "q": "tile:installer_backsplash", "b": "Tile backsplashes only (slab is in countertops)"},
  {"d": "Tile - shower pans labor", "u": "Units", "q": "in:showers", "b": "Shower pans"},
  {"d": "Countertops - labor & materials", "u": "SF", "q": "calc:counter_sf+tile:slab", "b": "Tops + slab backsplashes"},
  {"d": "Shower curb slab - labor & materials", "u": "LF", "q": "calc:curb_lf", "b": "4 LF per shower"},
  {"d": "Shower bench seat - labor & materials", "u": "SF", "q": "in:shower_bench_sf", "b": "Primary shower bench"},
  {"d": "Cabinetry - materials", "u": "Units", "q": "calc:cabinet_lf", "b": "Cabinet LF (base + upper + tall + vanity + built-ins by cabinet line)"},
  {"d": "Cabinetry - install labor", "u": "Units", "q": "calc:cabinet_lf", "b": "Same LF, installed by finish carpentry"},
  {"d": "Baseboard - install labor", "u": "LF", "q": "in:base_lf", "b": "Net of doors and cabinet runs"},
  {"d": "Closet packages - install labor", "u": "LF", "q": "calc:closet_shelf_lf+calc:closet_rod_lf", "b": "Shelf + rod LF, default closet standard"},
  {"d": "Window casing - install labor", "u": "Units", "q": "in:window_units", "b": "Window units (no schedule yet)"},
  {"d": "Window sill - install labor", "u": "Units", "q": "in:window_units", "b": "Window units (sill rule TBD)"},
  {"d": "Mud room built in - install labor", "u": "Units", "q": "in:mud_builtins", "b": "Mud lockers/bench sets"},
  {"d": "Wood fireplace mantle - install labor", "u": "Units", "q": "calc:fireplaces", "b": "Floating mantel per fireplace"},
  {"d": "Interior wood railings - install labor ", "u": "LF", "q": "in:interior_rail_lf", "b": "Stair rail + guard"},
  {"d": "Interior prehung door - materials", "u": "Units", "q": "in:doors_prehung", "b": "Single prehung leaves (pairs/bifolds counted as 1 unit each)"},
  {"d": "Interior barn door - materials", "u": "Units", "q": "in:doors_barn", "b": "Barn doors"},
  {"d": "Interior pocket door - materials", "u": "Units", "q": "in:doors_pocket", "b": "Pocket doors"},
  {"d": "Front door - materials", "u": "Units", "q": "1", "b": "Front entry"},
  {"d": "Exterior door standard - materials", "u": "Units", "q": "in:ext_doors_standard", "b": "Solid exterior doors"},
  {"d": "Exterior door full light - materials", "u": "Units", "q": "in:ext_doors_glass", "b": "Glass swing doors"},
  {"d": "Interior door hardware - materials", "u": "Units", "q": "in:door_hardware_sets", "b": "Passage/privacy/dummy sets"},
  {"d": "Front door hardware - materials", "u": "Units", "q": "1", "b": "Entry set"},
  {"d": "Bath hardware - materials", "u": "Units", "q": "calc:bath_rooms", "b": "Accessory sets per bath/powder"},
  {"d": "Shower glass enclosure", "u": "Units", "q": "in:showers", "b": "One per shower"},
  {"d": "Mirrors - bath hanging", "u": "Units", "q": "calc:lavs", "b": "One per lav"},
  {"d": "Toilet", "u": "Units", "q": "in:toilets", "b": "Plan count"},
  {"d": "Vanity bath sink", "u": "Units", "q": "calc:vanity_lavs", "b": "Bath lavs (powders separate)"},
  {"d": "Vanity bath faucet", "u": "Units", "q": "calc:vanity_lavs", "b": "One per sink"},
  {"d": "Powder bath sink", "u": "Units", "q": "in:powder_lavs", "b": "Powder rooms"},
  {"d": "Powder bath faucet ", "u": "Units", "q": "in:powder_lavs", "b": "Powder rooms"},
  {"d": "Shower and tub valves", "u": "Units", "q": "calc:valves", "b": "Showers + tubs"},
  {"d": "Free standing tub & filler", "u": "Units", "q": "in:freestanding_tubs", "b": "Plan"},
  {"d": "Bath Tub ", "u": "Units", "q": "in:alcove_tubs", "b": "Alcove tubs"},
  {"d": "Kitchen sink", "u": "Units", "q": "1", "b": "Main kitchen"},
  {"d": "Kitchen faucet", "u": "Units", "q": "1", "b": "Main kitchen"},
  {"d": "Garbage disposal", "u": "Units", "q": "1", "b": "Main kitchen"},
  {"d": "Wet bar sink", "u": "Units", "q": "in:bar_sinks", "b": "Wet bar + butler's/prep sinks"},
  {"d": "Wet bar faucet", "u": "Units", "q": "in:bar_sinks", "b": "One per bar sink"},
  {"d": "Hot water heater", "u": "Units", "q": "1", "b": "Standard"},
  {"d": "Kitchen pot filler faucet", "u": "Units", "q": "0", "b": "Not standard"},
  {"d": "Recess can lighting", "u": "Units", "q": "calc:cans", "b": "1 per 50 SF of finished floor (Elderberry ratio)"},
  {"d": "Pendant lighting", "u": "Units", "q": "calc:pendants", "b": "1 per 4 LF of island"},
  {"d": "Chandelier lighting", "u": "Units", "q": "calc:chandeliers", "b": "Dining, entry, stair"},
  {"d": "Bath lighting", "u": "Units", "q": "calc:lavs", "b": "Vanity light per lav"},
  {"d": "Closet lighting", "u": "Units", "q": "calc:closets", "b": "One per closet"},
  {"d": "Ceiling fan", "u": "Units", "q": "calc:fans", "b": "Primary + bedrooms/den"},
  {"d": "Exterior lighting", "u": "Units", "q": "calc:ext_lights", "b": "1 per exterior door + 2 at garage"},
  {"d": "Under cabinet lighting", "u": "Units", "q": "in:undercab_runs", "b": "Runs with uppers"},
  {"d": "Bath exhaust fan", "u": "Units", "q": "calc:bath_fans", "b": "Baths, powders, toilet rooms, laundries"},
  {"d": "Dryer vent", "u": "Units", "q": "in:laundries", "b": "One per laundry"},
  {"d": "Kitchen exhaust hood", "u": "Units", "q": "1", "b": "Hood duct (+ make-up air check)"},
  {"d": "New furnace - labor & materials", "u": "Units", "q": "in:hvac_systems", "b": "Per FAU"},
  {"d": "New air conditioner - labor & materials", "u": "Units", "q": "in:hvac_systems", "b": "Per FAU"},
  {"d": "Fireplace - labor & materials (42\" cosmo)", "u": "Units", "q": "calc:fireplaces", "b": "Units on the plan"},
  {"d": "Radon mitigation system", "u": "Units", "q": "1", "b": "Standard"},
  {"d": "Masonry - labor", "u": "SF", "q": "in:stone_sf+calc:fp_surround_sf", "b": "Exterior stone + fireplace surrounds"},
  {"d": "Masonry - materials", "u": "SF", "q": "in:stone_sf+calc:fp_surround_sf", "b": "Same, before waste"},
  {"d": "Stucco - labor & materials", "u": "SF", "q": "in:stucco_sf", "b": "Elevations"},
  {"d": "Siding install labor", "u": "Units", "q": "in:siding_sf", "b": "Siding SF from elevations"},
  {"d": "Exterior - labor & materials", "u": "SF", "q": "in:siding_sf", "b": "Paint/stain wood siding (stucco and stone excluded)", "cat": "22-Painting"},
  {"d": "Interior - labor & materials", "u": "SF", "q": "calc:paint_sf", "b": "Finished walls + ceilings + garage + mechanical", "cat": "22-Painting"},
  {"d": "Garage finish", "u": "SF", "q": "calc:garage_board_sf", "b": "Garage walls + ceiling"},
  {"d": "Window package", "u": "Units", "q": "in:window_units", "b": "Estimated units (no schedule)"},
  {"d": "Patio sliding doors", "u": "Units", "q": "in:sliders", "b": "Multi-slides and sliders"},
  {"d": "Patio doors ", "u": "Units", "q": "in:ext_doors_glass", "b": "Glass swing doors"},
  {"d": "Egress windows ", "u": "Units", "q": "in:egress", "b": "Basement egress"},
  {"d": "Garage door and opener", "u": "Units", "q": "in:garage_doors", "b": "Overhead doors"},
  {"d": "Window wells", "u": "Units", "q": "in:egress", "b": "Egress wells"},
  {"d": "Window well covers", "u": "Units", "q": "in:egress", "b": "Egress wells"},
  {"d": "Egress ladders", "u": "Units", "q": "in:egress", "b": "Egress wells"},
  {"d": "Basement slab ", "u": "SF", "q": "in:basement_floor_sf", "b": "Lowest level outline"},
  {"d": "Garage slab", "u": "Units", "q": "in:garage_slab_sf", "b": "Inside walls (SF)"},
  {"d": "Exterior flat work & driveway", "u": "SF", "q": "in:flatwork_sf", "b": "Drive, porch, terraces, patios"},
  {"d": "Under slab vapor barrier", "u": "SF", "q": "in:vapor_sf", "b": "Basement floor + crawl"},
  {"d": "Waterproofing", "u": "SF", "q": "in:dampproof_sf", "b": "Below-grade walls"},
  {"d": "Footings", "u": "LF", "q": "in:foundation_lf", "b": "Perimeter + interior foundation"},
  {"d": "Foundation walls", "u": "LF", "q": "in:foundation_lf", "b": "Perimeter + interior foundation"},
  {"d": "Framing - labor", "u": "SF", "q": "in:framing_sf", "b": "Gross framed floor area incl. garage"},
  {"d": "Framing labor - basement", "u": "SF", "q": "in:basement_finished_sf", "b": "Basement area sheet"},
  {"d": "Framing labor - garage", "u": "SF", "q": "in:garage_outer_sf", "b": "Garage outer"},
  {"d": "House wrap", "u": "Units", "q": "in:wall_gross_sf", "b": "Gross exterior wall SF"},
  {"d": "Window install labor ", "u": "Units", "q": "in:window_units+in:sliders", "b": "Windows + sliders"},
  {"d": "Wood staircase", "u": "Units", "q": "in:stairs", "b": "Stairs"},
  {"d": "Decking - labor & materials", "u": "SF", "q": "in:deck_sf", "b": "Framed decks/balconies"},
  {"d": "Roofing - metal", "u": "SQ", "q": "in:roof_metal_sq", "b": "Standing seam"},
  {"d": "Roofing - flat membrane", "u": "SQ", "q": "in:roof_lowslope_sq", "b": "Low-slope roofs"},
  {"d": "Roofing - shingled", "u": "SQ", "q": "in:roof_shingle_sq", "b": "Shingles"},
  {"d": "Gutters - K style", "u": "LF", "q": "in:gutter_lf", "b": "Eaves"},
  {"d": "Metal coping cap", "u": "LF", "q": "in:coping_lf", "b": "Parapets"},
  {"d": "Metal fascia ", "u": "LF", "q": "in:fascia_lf", "b": "Roof edges"},
  {"d": "Wall batt", "u": "SF", "q": "in:wall_insul_sf", "b": "Exterior walls net of glass"},
  {"d": "Ceiling foam/blow-in", "u": "SF", "q": "in:ceiling_insul_sf", "b": "Roof plan area"},
  {"d": "Interior - labor & materials", "cat": "18-Drywall ", "u": "sheet", "q": "calc:drywall_sheets", "b": "Board SF / 48 (4x12 sheets)"},
  {"d": "Landscaping - fine grading", "u": "SF", "q": "calc:land_finish_sf", "b": "Area to finish (allowance)"},
  {"d": "Landscaping - sod", "u": "SF", "q": "calc:land_sod_sf", "b": "Sod share of area to finish"},
  {"d": "mulch and rock", "u": "Units", "q": "calc:land_beds_sf", "b": "Bed SF (drip)"},
  {"d": "Landscaping - plantings", "u": "Job", "q": "calc:land_trees", "b": "Trees (shrubs with beds)"},
  {"d": "Sprinkler system", "u": "Job", "q": "1", "b": "One system"},
  {"d": "Interior railing", "u": "LF", "q": "in:interior_rail_lf", "b": "Stair rail + guard (metal option)"},
  {"d": "Exterior railing", "u": "LF", "q": "in:exterior_rail_lf", "b": "Decks and terraces"}
 ]
}
```

## Scripts
Write these into `kit/` after the methods/material-takeoff.md scripts. `rooms.py`, `schedule.py` and `takeoff_pdf.py` replace the kit's copies (same behavior plus new options).

### kit/prelim.py
```python
"""Prelim budget takeoff: apply default prelim standards to a measured preliminary set.
Usage: python3 prelim.py --work work --standards prelim_standards.json [--estimates work/<job>_estimates.json]
Reads  work/room_schedule.json (rooms carry 'type' from job_config), work/prelim_inputs.json (job measurements),
       work/takeoff.json (rough-pass sections) and the job's Estimates lines (optional, for the comparison table).
Writes work/room_schedule.json (finishes set to '<Finish> (std)'), work/takeoff.json (finish totals, wall tile,
       finish carpentry, casework, fixtures, landscaping, options, estimate_lines) and work/estimate_quantities.json.
Nothing here is priced: quantities only, mapped to the job's Estimates lines by Description."""
import argparse, json, math, os, re

ap = argparse.ArgumentParser()
ap.add_argument('--work', default='work'); ap.add_argument('--standards', required=True); ap.add_argument('--estimates', default=None)
a = ap.parse_args()
J = lambda n: os.path.join(a.work, n)
S = json.load(open(a.standards)); I = json.load(open(J('prelim_inputs.json')))
R = json.load(open(J('room_schedule.json'))); T = json.load(open(J('takeoff.json')))
H = S['heights']; fmt = lambda n: f'{n:,.0f}'
NOTE = I.get('notes', {})  # optional per-job wording: overrides the generated note for a row, keyed as below
nt = lambda k, d: NOTE.get(k, d)
CFG = json.load(open(J('job_config.json'))) if os.path.exists(J('job_config.json')) else {}
LV = CFG.get('levels', [])
def ft(h):
    i = int(h); n = round((h - i) * 12)
    return f"{i}'-{n}\"" if n else f"{i}'-0\""
def names(pred, cap=8):
    ns = []
    for r in R:
        if pred(r):
            n = r['name'].replace(' *', '').split(' (')[0]
            if n not in ns: ns.append(n)
    return ', '.join(ns[:cap]) + (f' and {len(ns) - cap} more' if len(ns) > cap else '') if ns else 'None'

# 1. floor finishes by room type and level
for r in R:
    t = r.get('type')
    if r['kind'] == 'otb' or not t: continue
    rule = S['floor'].get(t)
    if not rule: raise SystemExit(f"no floor standard for type '{t}' ({r['name']})")
    fin = rule.get(r['level'], rule['default'])
    r['finish'] = fin if fin in ('Unfinished', 'Concrete') else f'{fin} (std)'
json.dump(R, open(J('room_schedule.json'), 'w'), indent=1)
floor = {}
for r in R:
    if r['kind'] in ('room',) or (r['kind'] == 'unfinished'):
        k = r['finish'].split(' (')[0]; floor[k] = floor.get(k, 0) + (r['floor'] or 0)
garage = sum(r['floor'] or 0 for r in R if r['kind'] == 'garage')
gar_wall = sum(r['wall'] or 0 for r in R if r['kind'] == 'garage'); gar_ceil = sum(r['ceil'] or 0 for r in R if r['kind'] == 'garage')
fin_of = lambda f: (lambda r: r['kind'] == 'room' and r['finish'].split(' (')[0] == f)
heights_txt = ' / '.join(ft(l['height_ft']) for l in LV if l.get('height_ft')) or 'per the plans'
beds = len([r for r in R if r['kind'] == 'room' and r.get('type') in ('primary_bedroom', 'bedroom')])
n_lv = len(LV) or 1
smoke, co = beds + n_lv, n_lv + (1 if garage else 0)

# 2. wall tile and backsplashes
wt = []
for s in I['showers']:
    wt.append(dict(room=s['room'], surface='Shower walls', product='Std: tile, pan to ceiling', measure=f"{s['wall_lf']} LF of solid wall x {s['ceil_ft']:.0f} ft", sf=s['wall_lf'] * s['ceil_ft'], by='Tile installer', bid='-'))
    wt.append(dict(room=s['room'], surface='Shower floor', product='Std: mosaic', measure=f"{s['floor_sf']} SF (already in the floor tile total)", sf=s['floor_sf'], by='Tile installer', count=False, bid='-'))
for t in I['tub_showers']:
    w, d = t['alcove']; lf = w + 2 * d
    wt.append(dict(room=t['room'], surface='Tub surround', product='Std: tile, rim to ceiling', measure=f"{w:g}' x {d:g}' alcove, three walls ({lf:g} LF) x ({t['ceil_ft']:g} - {H['tub_rim_ft']:.2f}) ft", sf=lf * (t['ceil_ft'] - H['tub_rim_ft']), by='Tile installer', bid='-'))
for v in I['vanity_walls']:
    wt.append(dict(room=v['room'], surface='Vanity wall', product='Std: tile, top to ceiling', measure=f"{v['lf']:g} LF x ({v['ceil_ft']:g} - {H['vanity_top_ft']}) ft", sf=v['lf'] * (v['ceil_ft'] - H['vanity_top_ft']), by='Tile installer', bid='-'))
for p in I['powder_accent_walls']:
    wt.append(dict(room=p['room'], surface='Sink wall (accent)', product='Std: accent tile, floor to ceiling', measure=f"{p['lf']:g} LF x {p['ceil_ft']:g} ft", sf=p['lf'] * p['ceil_ft'], by='Tile installer', bid='-'))
for b in I['backsplashes']:
    sf = b['lf'] * (b['ceil_ft'] - H['counter_ft']) - b['less_sf']
    by = 'Countertop company' if b['by'] == 'slab' else 'Tile installer'
    wt.append(dict(room=b['room'], surface='Backsplash', product='Std: porcelain slab, counter to ceiling' if b['by'] == 'slab' else 'Std: tile, counter to ceiling',
                   measure=f"{b['lf']:g} LF x ({b['ceil_ft']:g} - {H['counter_ft']:g}) ft" + (f" less {b['less_sf']} SF window" if b['less_sf'] else ''), sf=sf, by=by, bid='-', bs=True))
wt.sort(key=lambda t: t['by'] != 'Tile installer')
tile_inst = sum(t['sf'] for t in wt if t['by'] == 'Tile installer' and t.get('count', True))
tile_bs = sum(t['sf'] for t in wt if t['by'] == 'Tile installer' and t.get('bs'))
slab = sum(t['sf'] for t in wt if t['by'] == 'Countertop company')

# 3. derived quantities
dep = {'counter': H['counter_depth_ft'], 'island': H['island_depth_ft'], 'vanity': H['vanity_depth_ft']}
C = {}
C['counter_sf'] = sum(c['lf'] * dep[c['depth']] for c in I['counters'])
C['curb_lf'] = 4 * len(I['showers'])
C['cabinet_lf'] = sum(c['lf'] for c in I['cabinets'])
shelf = rod = 0; closet_rows = []
for c in I['closets']:
    if c['kind'] == 'linen':
        sh = 5 * c['run_lf']; rd = 0; q = f"{fmt(sh)} LF shelf (5 high)"
    elif c['kind'] == 'primary':
        hang = c['run_lf'] - 9; sh = 2 * hang + 15; rd = 2 * hang
        q = f"{fmt(sh)} LF shelf + {fmt(rd)} LF rod; 1 drawer bank; 1 shoe unit; 1 tower" + (f"; {c['island_lf']:g} LF island" if c.get('island_lf') else '')
    else:
        sh = rd = 2 * c['run_lf']; q = f"{fmt(sh)} LF shelf + {fmt(rd)} LF rod"
    shelf += sh; rod += rd
    closet_rows.append(dict(group='Closets (default standard)', area=c['room'], item={'linen': '5 shelves', 'primary': 'Primary package'}.get(c['kind'], '2 shelves + 2 rods'), source='default closet standard', measure=f"{c['run_lf']:g} LF of run. {c['src']}", qty=q, bid='-'))
C['closet_shelf_lf'], C['closet_rod_lf'] = shelf, rod
n_prim = sum(1 for c in I['closets'] if c['kind'] == 'primary'); n_isl = sum(1 for c in I['closets'] if c.get('island_lf'))
C['fireplaces'] = len(I['fireplaces'])
C['fp_surround_sf'] = sum(f['face_lf'] * f['ceil_ft'] for f in I['fireplaces'])
rooms_of = lambda *ts: [r for r in R if r.get('type') in ts and r['kind'] == 'room']
C['bath_rooms'] = len(rooms_of('bath', 'powder'))
C['lavs'] = I['lavs']; C['vanity_lavs'] = I['lavs'] - I['powder_lavs']
C['valves'] = len(I['showers']) + len(I['tub_showers']) + I['freestanding_tubs']
fin_floor = sum(v for k, v in floor.items() if k not in ('Unfinished', 'Concrete'))
C['cans'] = round(fin_floor / S['lighting']['sf_per_can'])
isl = [c['lf'] for c in I['counters'] if c['depth'] == 'island']
C['pendants'] = max(2, round(sum(isl) / S['lighting']['island_pendant_lf'])) if isl else 0
C['chandeliers'] = len(I.get('chandelier_rooms', []))
C['closets'] = len(I['closets'])
C['fans'] = I.get('fan_rooms', 0)
C['ext_lights'] = I['ext_doors_standard'] + I['ext_doors_glass'] + I['sliders'] + 1 + S['lighting']['garage_exterior']
C['bath_fans'] = len(rooms_of('bath', 'powder', 'toilet', 'laundry'))
walls = sum(r['wall'] for r in R if r['kind'] == 'room'); ceils = sum(r['ceil'] for r in R if r['kind'] == 'room')
gar_board = sum(r['wall'] + r['ceil'] for r in R if r['kind'] == 'garage'); unf = sum(r['wall'] + r['ceil'] for r in R if r['kind'] == 'unfinished')
C['paint_sf'] = walls + ceils + gar_board + unf; C['garage_board_sf'] = gar_board
C['drywall_sheets'] = math.ceil(C['paint_sf'] / 48)
L = S['landscape']; site = I['site']
C['land_finish_sf'] = site['band_sf'] + site['drive_shoulder_sf']
C['land_sod_sf'] = round(C['land_finish_sf'] * L['split']['sod'], -1)
C['land_beds_sf'] = round(C['land_finish_sf'] * L['split']['beds_drip'], -1)
C['land_native_sf'] = round(C['land_finish_sf'] * L['split']['native_seed'], -1)
C['land_trees'] = round(C['land_finish_sf'] / 1000 * L['trees_per_1000_sf'])
C['land_edge_lf'] = round(C['land_sod_sf'] * L['sod_edge_lf_per_sf'], -1)

def val(expr):
    tot = 0
    for term in expr.split('+'):
        term = term.strip()
        if re.fullmatch(r'[\d.]+', term): tot += float(term)
        elif term.startswith('floor:'): tot += floor.get(term[6:], 0)
        elif term.startswith('in:'):
            x = I.get(term[3:], 0) or 0; tot += len(x) if isinstance(x, list) else x
        elif term.startswith('calc:'): tot += C[term[5:]]
        elif term == 'tile:floor': tot += floor.get('Tile', 0)
        elif term == 'tile:installer': tot += tile_inst
        elif term == 'tile:installer_backsplash': tot += tile_bs
        elif term == 'tile:slab': tot += slab
        else: raise SystemExit(f'unknown quantity term {term}')
    return tot

# 4. takeoff sections
T['set_label'] = 'preliminary plans (prelim budget pass)'
T['subtitle'] = 'Prelim budget takeoff: plan quantities with assumed default standard finishes'
T['basis'] = T['basis'].split(' ROUGH PASS')[0] + (' PRELIM BUDGET PASS: finishes are not selected yet, so every finish, fixture and allowance below is ASSUMED from the default prelim standards (' + S['version'] +
             ') and marked "(std)". Selections replace them at the finish pass. The early-budget table at the end maps each quantity to the job\'s Estimates line; nothing here is priced. No trade bids are on file yet.')
T['basis_sub'] = T['basis_sub'] + ' Finishes are assumed from default standards until selections are made.'
fw = S['floor_why']
T['finish_totals_title'] = 'Interior finish totals (assumed default standards - Finish Schedule not started)'
T['finish_totals'] = [
  {"item": "Hardwood floor (std)", "plan": "auto:floorall:Hardwood", "bid": "-", "notes": nt('hardwood', names(fin_of('Hardwood')) + '.')},
  {"item": "LVP floor (std)", "plan": "auto:floorall:LVP", "bid": "-", "notes": nt('lvp', names(fin_of('LVP')) + '.')},
  {"item": "Carpet (std)", "plan": "auto:floorall:Carpet", "bid": "-", "notes": nt('carpet', names(fin_of('Carpet')) + f". About {fmt(floor.get('Carpet', 0) / 9)} SY.")},
  {"item": "Tile floors (std)", "plan": "auto:floorall:Tile", "bid": "-", "notes": nt('tile', names(fin_of('Tile')) + ' (shower floors included).')},
  {"item": "Rubber gym floor (std)", "plan": "auto:floorall:Rubber", "bid": "-", "notes": nt('rubber', names(fin_of('Rubber')) + '.')},
  {"item": "Wall tile (tile installer)", "plan": f"about {fmt(round(tile_inst, -1))} SF", "bid": "-", "notes": nt('wall_tile', ', '.join(dict.fromkeys(f"{t['room']} {t['surface'].lower()}" for t in wt if t['by'] == 'Tile installer' and t.get('count', True))) + '. See Wall tile and backsplashes.')},
  {"item": "Slab backsplash (countertop co.)", "plan": f"about {fmt(round(slab, -1))} SF", "bid": "-", "notes": nt('slab', (', '.join(b['room'] for b in I['backsplashes'] if b['by'] == 'slab') or 'None') + ', counter to ceiling.')},
  {"item": "Stairs", "plan": f"{I['stairs']} stairs, {I['stair_treads']} treads, {I['stair_risers']} risers", "bid": "-", "notes": "Wood treads (Template); painter paints the risers. " + I['stair_note']},
  {"item": "Interior walls", "plan": "auto:walls", "bid": "-", "notes": nt('walls', f"Finished rooms; net of interior doorways; {heights_txt} ceilings by level.")},
  {"item": "Ceilings", "plan": "auto:ceilings", "bid": "-", "notes": nt('ceilings', 'Flat unless an option says otherwise.')},
  {"item": "Garage", "plan": f"{fmt(garage)} floor / {fmt(gar_wall)} wall / {fmt(gar_ceil)} ceiling SF" if garage else 'None', "bid": "-", "notes": nt('garage', 'Inside walls; 5/8\" Type X at the house wall.')},
  {"item": "Paint (walls + ceilings)", "plan": f"about {fmt(round(C['paint_sf'], -2))} SF", "bid": "-", "notes": "Finished rooms + garage + mechanical; plus doors, base, casing and stair risers."},
  {"item": "Drywall board", "plan": f"about {fmt(round(C['paint_sf'], -2))} SF ({C['drywall_sheets']} 4x12 sheets)", "bid": "-", "notes": "Before waste."}]
T['wall_tile'] = dict(title='Wall tile and backsplashes (assumed default standards)', rule=S['wall_tile']['rule'] + ' Standard surfaces: ' + ' '.join(S['wall_tile']['standard_surfaces']),
                      rows=wt, note='Products are placeholders until the Finish Schedule is set; the Finish Schedule has the final say on tile.')
fc = []
for f in I['fireplaces']:
    fc.append(dict(group='Fireplaces (std: stone surround floor to ceiling, floating mantel)', area=f['room'], item='Stone surround', source='Std', measure=f"{f['face_lf']:g} LF of face x {f['ceil_ft']:g} ft. {f['src']}", qty=f"about {fmt(f['face_lf'] * f['ceil_ft'])} SF", bid='-'))
    fc.append(dict(group='Fireplaces (std: stone surround floor to ceiling, floating mantel)', area=f['room'], item='Unit + floating mantel', source=S['fireplace']['unit'], measure='Unit sets the framed opening.', qty='1 + 1', bid='-'))
if I.get('fireplace_note'):
    fc.append(dict(group='Fireplaces (std: stone surround floor to ceiling, floating mantel)', area='-', item='Fireplace count', source='Plans + elevations', measure=I['fireplace_note'], qty=I.get('fireplace_check', 'confirm'), bid='-'))
fc += [dict(group='Built-ins', area='Mud room', item=b['item'], source=b.get('src', 'Plans') + ' + std', measure='Built on site by finish carpentry.', qty=f"{b['lf']:g} LF", bid='-') for b in I['mud_builtins']]
if I.get('feature_walls'):
    fc.append(dict(group='Built-ins', area=I.get('feature_wall_room', 'Living'), item='Specialty trim / feature wall (allowance)', source='Template rows (Dining Trim Details, Great Room Detail Walls)', measure='Location by the designer.', qty=f"{I['feature_walls']} wall{'s' if I['feature_walls'] > 1 else ''}, about {S['trim']['feature_wall_allowance_sf'] * I['feature_walls']} SF", bid='-'))
fc += closet_rows
fc.append(dict(group='Closets (default standard)', area='All closets', item='Total', source='', measure=f"{fmt(sum(c['run_lf'] for c in I['closets']))} LF of run in {len(I['closets'])} closets", qty=f"{fmt(shelf)} LF shelf; {fmt(rod)} LF rod" + (f"; {n_prim} drawer bank; {n_prim} shoe unit" if n_prim else '') + (f"; {n_isl} closet island" if n_isl else ''), bid='-'))
cas_lf = I['door_leaves_by_height']
casing = cas_lf['8'] * 2 * S['trim']['casing_lf_per_side']['8'] + cas_lf['6.67'] * 2 * S['trim']['casing_lf_per_side']['6.67']
fc += [dict(group='Trim and doors (std: ' + S['trim']['door_style'] + '; ' + S['trim']['base'] + '; no crown)', area='Whole house', item=i, source='Plan + std', measure=m, qty=q, bid='-') for i, m, q in [
    ('Base', 'Finished-room wall length less exterior doors and cabinet runs.', f"about {fmt(I['base_lf'])} LF"),
    ('Door casing', f"{cas_lf['8']} openings at 8'-0\" and {cas_lf['6.67']} at 6'-8\", both sides.", f"about {fmt(round(casing, -1))} LF"),
    ('Interior doors', I['doors_prehung_note'] + f"; barn {I['doors_barn']}, pocket {I['doors_pocket']}.", f"{I['doors_prehung'] + I['doors_barn'] + I['doors_pocket']} units"),
    ('Door hardware', I['door_hardware_note'], f"{I['door_hardware_sets']} sets"),
    ('Window casing and sills', I['window_note'] + '; sill rule TBD.', f"about {I['window_units']} windows"),
    ('Stair rail', I.get('interior_rail_note', 'Stair rails and open-to-below guards (allowance).'), f"about {I['interior_rail_lf']} LF")]]
T['finish_carpentry'] = dict(title='Finish carpentry: fireplaces, built-ins, closets, trim and doors (assumed default standards)', rule=S['closets']['rule'] + ' ' + S['fireplace']['surround'] + ' No crown molding.', rows=fc,
                             note='Quantities from the preliminary plans with default standards applied; replace with the Finish Schedule and cabinet plans at the finish pass.')
cw = [dict(group='Cabinets (cabinet line; finish carpentry installs)', area=c['room'], item=c['item'], source=c.get('src', 'Plans')[:60], measure='Plan run', qty=f"{c['lf']:g} LF", bid='-') for c in I['cabinets']]
cw.append(dict(group='Cabinets (cabinet line; finish carpentry installs)', area='All', item='Total', source='', measure='Base + upper + tall + island + vanities', qty=f"{fmt(C['cabinet_lf'])} LF", bid='-'))
cw += [dict(group='Countertops (std: quartz/porcelain; countertop company)', area=c['room'], item='Top', source=c['src'][:60], measure=f"{c['lf']:g} LF x {dep[c['depth']]:.2f} ft", qty=f"{fmt(c['lf'] * dep[c['depth']])} SF", bid='-') for c in I['counters']]
cw.append(dict(group='Countertops (std: quartz/porcelain; countertop company)', area='All', item='Total tops + slab backsplash', source='', measure=f"{fmt(C['counter_sf'])} SF tops + {fmt(slab)} SF slab backsplash", qty=f"about {fmt(round(C['counter_sf'] + slab, -1))} SF", bid='-'))
T['casework'] = dict(title='Cabinets and countertops (assumed default standards)', rows=cw, note='No cabinet plans yet: runs scaled from the floor plans; uppers are an allowance.')
fx = []
pl = [('Toilets', I['toilets']), ('Bath lavs + faucets', C['vanity_lavs']), ('Powder lavs + faucets', I['powder_lavs']), ('Shower / tub valves and trim', C['valves']),
      ('Freestanding tub + floor filler', I['freestanding_tubs']), ('Alcove tub', I['alcove_tubs']), ('Kitchen sink, faucet, disposal', 1), ('Bar / prep sinks + faucets', I['bar_sinks']),
      ('Laundry sink', I['laundry_sinks']), ('Water heater', S['plumbing']['water_heater']), ('Hose bibs', S['plumbing']['hose_bibs'])]
fx += [dict(group='Plumbing fixtures (plan count; std trim level)', area='-', item=i, source='Plan', measure='', qty=str(q), bid='-') for i, q in pl]
lt = [('Recessed cans', C['cans'], f"1 per {S['lighting']['sf_per_can']} SF of finished floor ({fmt(fin_floor)} SF; Elderberry ratio)"), ('Island pendants', C['pendants'], '1 per 4 LF of island'),
      ('Chandeliers', C['chandeliers'], ', '.join(I.get('chandelier_rooms', [])).capitalize() or '-'), ('Vanity lights', C['lavs'], '1 per lav'), ('Closet lights', C['closets'], '1 per closet'),
      ('Ceiling fans', C['fans'], nt('fans', 'Primary bedroom + each bedroom/den')), ('Exterior lights', C['ext_lights'], '1 per exterior door + 2 at the garage'), ('Under-cabinet runs', I['undercab_runs'], nt('undercab', 'Kitchen, pantry and bar runs on the plans')),
      ('Smoke / CO detectors', f'{smoke} / {co}', '1 per bedroom + 1 per level; CO 1 per level' + (' + garage' if garage else ''))]
fx += [dict(group='Lighting and electrical (std allowances)', area='-', item=i, source='Std', measure=m, qty=str(q), bid='-') for i, q, m in lt]
fx += [dict(group='Appliances (std package)', area='Kitchen' if 'Outdoor' not in s else 'Outdoor', item=s, source='Template', measure=I.get('appliance_note', 'Sizes per plan') if s.startswith('Range') else '', qty='1', bid='-')
       for s in S['appliances'] if 'Washer' not in s and ('Outdoor' not in s or I.get('outdoor_kitchen'))]
fx.append(dict(group='Appliances (std package)', area='Laundry', item='Washer / dryer', source='Std', measure='Not included in the standard package', qty='0 (confirm)', bid='-'))
fx += [dict(group='HVAC', area='-', item=i, source='Plan + std', measure=m, qty=str(q), bid='-') for i, q, m in [
    ('Furnace + AC systems', I['hvac_systems'], I.get('hvac_note', 'Per FAU shown on the plans (1 in mechanical if none labeled)')), ('Bath / laundry exhaust fans', C['bath_fans'], 'Baths, powders, toilet room, laundries'),
    ('Dryer vents', I['laundries'], ''), ('Kitchen hood duct', 1, nt('hood', 'Make-up air if the hood is over 400 CFM')), ('Fireplaces', C['fireplaces'], nt('fireplaces', 'Gas, direct vent')), ('Radon system', 1, '')]]
fx += [dict(group='Glass and mirrors', area='-', item=i, source='Std', measure=m, qty=str(q), bid='-') for i, q, m in [
    ('Shower glass', len(I['showers']), '1 per shower'), ('Mirrors', C['lavs'], '1 per lav'), ('Exterior glass railing', f"about {I['exterior_rail_lf']} LF", I['exterior_rail_note'])]]
T['fixtures'] = dict(title='Fixtures, lighting, appliances and HVAC (plan counts + default standard allowances)', rows=fx, note='Counts from plan symbols where shown; everything else is a standard allowance until the electrical plans and the Finish Schedule exist.')
ls = [dict(group='Site areas (reference)', area='Lot', item='Lot area', source=site.get('src', 'Site plan'), measure='', qty=f"{fmt(site['lot_sf'])} SF", bid='-'),
      dict(group='Site areas (reference)', area='House', item='House + terraces + porch', source=site.get('src', 'Site plan'), measure='Outside of walls with terraces', qty=f"{fmt(site['house_terraces_sf'])} SF", bid='-'),
      dict(group='Site areas (reference)', area='Drive', item='Driveway / front court', source=site.get('src', 'Site plan'), measure='', qty=f"about {fmt(site['drive_sf'])} SF", bid='-'),
      dict(group='Allowance (no landscape concept yet)', area='Around the house', item='Area to finish (fine grade, topsoil)', source='Std', measure=f"{L['band_ft']} ft band around house and terraces ({fmt(site['band_sf'])} SF) + drive shoulders ({fmt(site['drive_shoulder_sf'])} SF)", qty=f"about {fmt(C['land_finish_sf'])} SF", bid='-'),
      dict(group='Allowance (no landscape concept yet)', area='Rear / side yards', item='Sod (default standard)', source='Std split', measure=f"{L['split']['sod']:.0%} of the area to finish", qty=f"about {fmt(C['land_sod_sf'])} SF; {fmt(C['land_edge_lf'])} LF edge", bid='-'),
      dict(group='Allowance (no landscape concept yet)', area='Foundation and beds', item='Beds: rock/mulch, shrubs, drip', source='Std split', measure=f"{L['split']['beds_drip']:.0%} of the area to finish", qty=f"about {fmt(C['land_beds_sf'])} SF", bid='-'),
      dict(group='Allowance (no landscape concept yet)', area='Slopes', item='Native seed / erosion control', source='Std split', measure=f"{L['split']['native_seed']:.0%} of the area to finish", qty=f"about {fmt(C['land_native_sf'])} SF", bid='-'),
      dict(group='Allowance (no landscape concept yet)', area='Yard', item='Trees', source='Std', measure=f"{L['trees_per_1000_sf']:g} per 1,000 SF to finish", qty=str(C['land_trees']), bid='-'),
      dict(group='Allowance (no landscape concept yet)', area='Whole site', item='Irrigation', source='Std', measure='Spray for sod, drip for beds', qty=f"{fmt(C['land_sod_sf'])} SF spray; {fmt(C['land_beds_sf'])} SF drip", bid='-')]
T['landscaping'] = dict(title='Landscaping (standard allowance)', rule=L['note'] + ' ' + site['soils_note'], rows=ls, note=f"Rest of the lot (about {fmt(site['lot_sf'] - site['house_terraces_sf'] - site['drive_sf'] - C['land_finish_sf'])} SF) is assumed left native. Replace with the landscape concept when it exists.")
T['method'] = [m for m in T.get('method', []) if not m.startswith('Not measured in this pass')] + ['Prelim budget pass: finishes, wall tile, closets, fireplaces, cabinets, counters, fixtures, lighting and landscaping are assumed from the default prelim standards (' + S['version'] + ') applied to the plan measurements in prelim_inputs.json; still not measured: window schedule, insulation R-values, electrical counts from plans, trusses, civil grading.']
T['options'] = dict(title='Options (deltas from the standard)', rows=[[o['option'], o['change']] for o in I['options']])
# 5. early-budget table: Estimates lines
est = json.load(open(a.estimates)) if a.estimates else []
norm = lambda s: re.sub(r'\s+', ' ', (s or '').strip().lower())
rows, out = [], []
for e in S['estimate_lines']:
    q = val(e['q']); q = round(q, 1) if q < 100 else round(q)
    hits = [x for x in est if norm(x['desc']) == norm(e['d']) and (not e.get('cat') or norm(x['cat']) == norm(e['cat']))]
    cur = hits[0] if hits else None
    cq = cur['qty'] if cur else None
    diff = cq is None or q == 0 and cq not in (0, None) or (q and cq is not None and abs(cq - q) / max(q, 1) > 0.25)
    rows.append([cur['cat'] if cur else '-', e['d'].strip(), e['u'], fmt(q) if q >= 10 else f'{q:g}', ('!' if diff else '') + ('-' if cq is None else (fmt(cq) if cq >= 10 else f'{cq:g}')), e['b']])
    out.append(dict(description=e['d'].strip(), unit=e['u'], prelim_qty=q, basis=e['b'], estimate_id=cur['id'] if cur else None, current_qty=cq, current_unit_price=cur['price'] if cur else None))
rows.sort(key=lambda r: (int(r[0].split('-')[0]) if r[0][0].isdigit() else 99, r[1]))
T['estimate_lines'] = dict(title='Early budget quantities by Estimates line (internal)', rows=rows,
    note='Prelim quantity = plans + default standards. Current = the Quantity on this job\'s Estimates line today; red where it is blank or more than 25% off. Unit prices are not touched. Lines not listed (soft costs, job costs, fees, allowances by job) are outside the takeoff.')
json.dump(out, open(J('estimate_quantities.json'), 'w'), indent=1)
json.dump(T, open(J('takeoff.json'), 'w'), indent=1)
print('floor by finish', {k: round(v) for k, v in floor.items()}, 'garage', garage)
print('tile installer', round(tile_inst), 'slab', round(slab), 'counters', round(C['counter_sf']), 'cabinets LF', C['cabinet_lf'], 'shelf/rod', shelf, rod, 'cans', C['cans'])
print('estimate lines', len(rows), 'matched', sum(1 for o in out if o['estimate_id']), 'flagged', sum(1 for r in rows if r[4].startswith('!')))
for o in out:
    if not o['estimate_id']: print('  no Estimates line:', o['description'])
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
ap.add_argument('--wall-fill', default='0.7,0.7,0.7', help='rgb of the wall poche fill (see inspect_plans)')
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
fillc = tuple(round(float(v), 2) for v in a.wall_fill.split(','))
skipw = {round(float(v), 2) for v in a.skip_widths.split(',') if v}
d = fitz.open(a.pdf); p = d[a.page - 1]
drawings = p.get_drawings()

# 1. wall mass from the poché fill: chain 'l' items into closed sub-polygons
polys = []
for x in drawings:
    if not x.get('fill') or tuple(round(v, 2) for v in x['fill']) != fillc:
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
        fin[r['finish']] += r['floor'] or 0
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