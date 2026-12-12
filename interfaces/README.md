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

32 more coded pages to do. Order: the rest of Bidding & Vendor Management, Estimating, Client Work, then Design and Materials, Renderings and Specs, Schedule Management, Accounting & Draws, Operations, Portals.
