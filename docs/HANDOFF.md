# Favorite Son handoff

This is the operating manual for the Favorite Son website. The public site is a small Next.js app. The owner edits the opening hours, menu, drinks, homepage photos, and the Our Story photo in Sanity. The service notice, reservations, and the neon sign live in the repo.

Background research that is not shown on the site is in [`favorite-son-research-brief.md`](../favorite-son-research-brief.md) at the repo root. That file is the in-repo copy. Jake holds the original research archive (ChatGPT, September 24–25, 2026).

## Domain and hosting

`favoritesonnyc.com` is registered at Squarespace Domains. The registration was at Google Domains and moved to Squarespace in 2023. DNS stays on the Squarespace nameservers:

- `nse1.squarespacedns.com`
- `nse2.squarespacedns.com`
- `nse3.squarespacedns.com`
- `nse4.squarespacedns.com`

Those records point the site at Vercel. Production is [www.favoritesonnyc.com](https://www.favoritesonnyc.com). The apex domain redirects to www. The same deployment is also at [favoritesonnyc.vercel.app](https://favoritesonnyc.vercel.app).

The Vercel project is under the `dcldev` Vercel team. Pushes to `main` deploy to production. Pull request branches get preview deployments.

The GitHub repo is [dcl-development/favoritesonnyc](https://github.com/dcl-development/favoritesonnyc).

## Stack and local development

Next.js 16.4 (App Router), React 19.3, TypeScript, and Tailwind CSS 4. Sanity Studio is embedded at `/studio` through `next-sanity`. Node and npm are the toolchain. There is no Bun script.

```sh
npm install
npm run dev
```

Open http://localhost:3000. `npm run build` makes a production build, `npm run start` serves that build, and `npm run lint` runs ESLint.

The Sanity project id and dataset default to production (`gdzx3zp3` / `production`) in `src/sanity/env.ts`, so a checkout can render the live menu without a local env file. Copy `.env.example` to `.env.local` only when you need to point somewhere else:

```sh
NEXT_PUBLIC_SANITY_PROJECT_ID=gdzx3zp3
NEXT_PUBLIC_SANITY_DATASET=production
```

There is no seed script. All content is created and edited in Studio.

Pages revalidate from Sanity about every 60 seconds (`src/lib/cms.ts`). A Studio publish shows up on the site after that, or on the next deploy.

## Pages and routes

| URL | What it is |
| --- | --- |
| `/` | Home. Neon sign, the neon `menu` / `reservations` / `gift cards` links, the service notice, the photo strip, the menu pad (food on top, wine & drinks under it), and the footer. The neon `menu` scrolls down to the pad (`#menu`). |
| `/menu` | The same menu pad on the wall: food on top, wine & drinks under it. The hash follows the sheet on top (`#food`, `#drinks`). |
| `/menu#drinks` | Opens with the wine & drinks sheet on top. |
| `/drinks` | Permanent redirect (308) to `/menu#drinks`. Also `/drinks/*`. |
| `/visit` | Address, phone, hours, `[ book a reservation ]`, Instagram, one paragraph, then the storefront photo. No site footer. |
| `/story` | Our Story. The nav label is “our story”. The path is `/story`, not `/our-story`. |
| `/reservations` | Temporary redirect (307) to the Toast Tables link in `site.ts`. `/reserve` does the same. Handy for Instagram, print, and menus. |
| `/studio` | Sanity Studio. `/admin` redirects here. |
| `/sitemap.xml`, `/robots.txt` | Generated. The sitemap lists `/`, `/menu`, `/visit`, and `/story`. |

Inner pages share `Sheet` (`src/components/Sheet.tsx`), which puts them on the same block wall as home: the small pie mark, “favorite son”, the kicker and the bracket links on the wall at the top, a stone band, then the page on a sheet of paper taped to the wall (torn edges from `src/lib/tear.ts`, two strips of tape), then the footer on its own piece of wall. Visit passes `footer={false}`. `/menu` passes `bare` and brings its own paper (the menu pad). The menu’s error screen uses `Sheet` too. `/menu` has no `loading.tsx` on purpose: with one, the menu stayed on the loading line without JavaScript.

**The menu pad** (`src/components/TearPad.tsx`, built by `MenuPad.tsx`; styles under “paper on the wall” in `globals.css`). The menu is a tear-off pad taped to the wall (two strips of tape, one at each top corner): the food sheet on top, the wine & drinks sheet under it, with its edge just showing. The top right corner of the top sheet has the other sheet’s name as a dotted-underline link (`drinks` / `food`). Tapping it, or the `[ drinks ]` / `[ food ]` link at the foot of the sheet, tears the top sheet off the wall: it tugs against the tape, then falls away (760ms), and the sheet under it is now on top. The torn page goes back under the pad, so you can tear your way back. The tape belongs to the pad and stays on the wall. Focus moves to the new sheet’s title, and the sheet underneath is `inert`. Reduced motion swaps the sheets with no animation. Without JavaScript both sheets show one after the other. The food sheet starts straight into small plates (the service notice is not repeated on it). “glass / bottle” sits at the right of the first wine heading (sparkling, unless it is empty). Dish and wine names are regular weight, under bold section titles. Food and drinks come from `FoodBoard` and `DrinksBoard`, so the Studio show/hide switches apply on home and `/menu` alike. If Sanity fails for one board, the pad shows only the other; if both fail, home skips the pad and the neon `menu` links to `/menu`.

The visit paragraph is fixed copy: no takeout, no slices, walk-ins welcome, reservations available, a heated, enclosed patio, and parties of 8 or more should call. “Call” is a `tel` link.

## Contact and reservations

From `src/content/site.ts`:

- Address: 1210 Forest Avenue, Staten Island, NY 10310
- Phone and owner email: see the client row in Notion
- Instagram: [@favoritesonnyc](https://www.instagram.com/favoritesonnyc/)
- Press: the SILive story, linked from the Our Story page

Reservations are a Toast Tables link, not an API:

https://toast.app/r/favorite-son-llc-1210-forest-avenue

Home uses `[ reservations ]`. Visit uses `[ book a reservation ]`. Both open that URL in a new tab. Parties of 8 or more are asked to call. On a fine-pointer desktop, hovering the home reservations link shows that note. It is also in the visit paragraph.

**Reservations and walk-ins popup.** A dialog opens on whatever page a visitor lands on, once per browser session (a new tab or window, or reopening the browser, shows it again; a reload does not). Dismissing it any way (Got it, Esc, tapping outside) counts. It says walk-ins are welcome (small room, heated enclosed patio), reservations need a card and must be confirmed, and parties of 8 or more should call, then shows the email and phone. The copy is `reservationNotice` in `src/content/site.ts`; the component is `src/components/ReservationNotice.tsx`, mounted in `src/app/layout.tsx` and skipped on `/studio`. Memory is `sessionStorage` (key `fs-reservation-notice`), so to see it again, use a private window. `/reservations` and `/reserve` redirect to the Toast link (`next.config.ts`).

Hours live in Sanity, singleton `hours`: seven weekly days plus a `specialDates` list (date, optional `until` for a range, closed or opens/closes, optional note; overlaps blocked in Studio). A special date overrides that day's weekly hours. `getHours()` (`src/lib/cms.ts`, 60-second revalidation) feeds `src/lib/hours.ts`, which derives everything in America/New_York: the visit page week plus upcoming special dates, the footer and 404 line (always generated), the sticky bar and home sign status line (alternates with a notice for a special date within 7 days), meta descriptions, and JSON-LD `openingHoursSpecification` + `specialOpeningHoursSpecification`. Past special dates drop off on their own. If Sanity is unreachable, the site uses 4–9 daily.

**Google Business Profile is still synced by hand.** Whenever hours or special dates change in Sanity, the GBP needs the same edit. The Studio field descriptions carry this reminder.

Automatic sync is being built in steps. Done: `src/lib/gbp.ts` converts the Sanity hours into the body of a Business Information API `locations.patch` call (weekly `regularHours`, plus `specialHours` expanded to one entry per day because Google caps each period under 24 hours; notes are not sent). `/api/gbp/preview` shows that payload and sends nothing. Not done: Google API access (Google reviews an application, up to 14 days, and a quota of 0 means not approved yet), OAuth credentials from an owner/manager of the profile, and the Sanity publish webhook that triggers the push. When it is built, the push must read Sanity strictly: `getHours()` falls back to 4–9 when Sanity is down, and that must never be sent to Google.

## Business facts and content rules

Use these when writing or editing public copy. The published Sanity menu already follows the menu rules below.

**Identity**

- Legal name: Favorite Son Pizzeria & Wine Bar. The wordmark on the site is lowercase “favorite son”.
- Address: 1210 Forest Avenue, Staten Island, NY 10310. Say “Forest Avenue, Staten Island.” Westerleigh and Port Richmond are both used elsewhere, and the neighborhood name is not settled.
- Danny Ippolito is the contact. His email and phone are on the client row in Notion.
- Hours: every day, 4–9pm (in Sanity). The restaurant opened September 9, 2026.
- Instagram: [@favoritesonnyc](https://www.instagram.com/favoritesonnyc/). Danny’s account is [@shaolinsomm](https://www.instagram.com/shaolinsomm/).
- Google listing: https://www.google.com/maps?cid=1258756891494654008. The site’s address link is a maps search for the street address.
- The Facebook page linked from Danny is labeled Unofficial. Do not link it.

**How to describe the food**

- The oven is an electric Moretti Forni. Never call it wood-fired or coal-fired.
- The pies are naturally leavened, New York-style sourdough, 14 inches, cut into six slices.
- Do not invent fermentation hours, superlatives, awards, or health grades. Press and comments that say “first” or “best” are not the restaurant’s claims.
- Beet salad is arugula, orange, pistachio, and goat cheese, and it is marked for nuts. Do not change the cheese to robiola.
- Tiramisu cannoli is one dessert (three chocolate-covered minis), not two dishes.
- “Baby, you’re driving” contains alcohol (bison-grass vodka, grapefruit liqueur, lime, Lillet Blanc). It is not a mocktail. Athletic Run Wild is the nonalcoholic beer.
- The beer list is those five, at $7–$9: Menabrea Bionda $8, Forst Doppelbock $7, Five Boroughs Gridlock hazy IPA $9, Killsboro Antipasto! pilsner $8, Athletic Run Wild $8.
- Nut marks follow the printed menu: beet salad, butternut squash, olive oil cake, and tartufo.

**Decisions from Danny**

- Cellario, Langhe Timorasso: Cellario is the producer. The grape field reads `timorasso` (`2024, piedmont · 13% · timorasso`).
- The Sicily white is `barraco, “fior di bianco”`, lowercase like the other producers.
- Day Wines’ tasting note reads `navel orange, dried mango, grippy`.
- Porchetta & peppers stays `mozz, long hots, parm`.
- Wine prices are glass and bottle. Pour sizes stay off the list.
- Graceanne stays in the opening of Our Story, as written: “Favorite Son is Danny Ippolito and Graceanne Belmonte-Ippolito’s pizzeria on Forest Avenue.” Danny can edit that paragraph, and the one under it, in Studio. The SILive link stays in the page.
- Reuse of the site photos is granted.
- Athletic Run Wild is the only nonalcoholic drink. Nothing else is added.
- Allergies stay on the note under the menu. There is no separate dietary line.

## Sanity

Studio config is `sanity.config.ts`. Project `gdzx3zp3`, dataset `production`, API version `2026-09-26`. The desk is titled “All content” (`src/sanity/structure.ts`). The Studio opens on the Home hub (`src/sanity/hub/`), which is how Danny edits. Menu items (hide/show switches, a short edit sheet, Add per section, arrows to reorder) and homepage photos (an album: add from the camera roll, label, move, remove) save straight to the published documents, with no Publish step. Hours have their own hub screen too (holidays and days off first, then the week; same checks as the Studio form, shared in `src/sanity/schemaTypes/hoursRules.ts`), also saving straight to the site. Only Our Story still uses the Sanity form and Publish; a notice on Home lists any unpublished drafts. The "All content" desk shows the full lists only to the Sanity user ids in `FULL_STRUCTURE_USERS` (`src/sanity/structure.ts`; on the free plan everyone is an Administrator, so roles can't be used). Everyone else sees only Our Story there. The Studio is always light (`scheme="light"` in `Studio.tsx`).

The owner can edit:

- **Food menu.** Dishes in Small plates, Red pies, White pies, and Dolci. Each item has available tonight (show on the site, or hide for the night / 86), name, ingredients, price, section, a nuts flag, and sort order. Hidden items do not appear on the menu page; empty sections omit their headings.
- **Wine & drinks.** Wines (sparkling, white & orange, red, sweet) with year/place/grapes, a tasting note, glass price, and bottle price. Cocktails and beer are separate “pour” documents with name, optional note, and price. The same show/hide and sort order fields apply.
- **Homepage photos.** Image with a hotspot, a short label, alt text, and sort order. These replace the photo strip when at least one complete photo is published.
- **Opening hours.** One document, id `hours`, first in the desk. Weekly hours plus special dates.
- **Our Story.** One document, id `story`. Opening paragraph and second paragraph (this is where Graceanne is named), then a photo with a hotspot. Alt text is required once an image is uploaded. The hotspot is what stays in the frame. Leave the photo empty to keep the kitchen picture.

The phone, the address, the reservation URL, the service notice, and the SILive link are not in Studio. Change those in `src/content/site.ts` and `src/app/visit/page.tsx`.

If Sanity cannot be reached (`src/lib/cms.ts`):

- Menu, drinks, and Our Story show the page's error screen with “try again”. There is no static copy of them in the repo.
- The homepage photo strip is hidden.
- Hours fall back to `DEFAULT_HOURS` in `src/lib/hours.ts` (4–9 daily), since the footer and sticky bar always need something.
- Our Story always uses the kitchen photo `/photos/kitchen.jpg` unless a photo is published in Studio.

A successful fetch that returns no documents is different. An empty food list or an empty drinks list shows “the board is blank tonight” / “the list is blank tonight”. An empty homepage photo list hides the strip. An Our Story document with no image still uses the kitchen photo.

The live 86 switch is Sanity “Available tonight?” → hide from the menu tonight.

## Design

Type is American Typewriter, with Courier New as the fallback (`--font-type` in `src/app/globals.css`). The voice on the page is lowercase.

Colors:

| Token | Hex | Where it shows |
| --- | --- | --- |
| `--wall` | `#e8e1d2` | Page background. `html` and `body` both use it, including under the home footer. |
| `--paper` | `#f8f4eb` | Inner pages, the sticky bar, photo captions, and the browser `theme-color`. |
| `--ink` | `#1a140f` | Text. |
| `--soft` | `#4a3d34` | Secondary lines. |

Bracket links are the page nav and the reservation buttons: `[ menu ]`, `[ visit ]`, `[ our story ]`, `[ reservations ]`, `[ book a reservation ]`. They have no resting underline. On hover, focus, or press, the brackets move 2px outward and return. The current page on inner nav is a dotted mark under the word, not under the brackets.

Other inline links (phone, address, email, Instagram, menu jumps, “call”) use a 1px dotted underline, current color, about 3px offset. Hover stays dotted.

iOS Safari draws American Typewriter lighter than Chrome. Inside `@supports (-webkit-touch-callout: none)` only, body text uses `font-weight: 500`, automatic font smoothing, and a 0.2px stroke. Explicit 400 styles on the sign and menu prices become 500 there. Headings stay 600. Studio resets that treatment so the editing UI does not pick it up. The font family does not change.

The viewport is `cover`, so `env(safe-area-inset-*)` is real on iPhone. The sticky bar pads the top inset. The footer pads the bottom inset. Visit has no footer, so the sheet pads the bottom inset instead. `body` has `min-height: 100dvh`.

The sticky bar is fixed to `top: 0` and hidden with `translate3d(0, -110%, 0)` until the page scrolls past 48px. A `::before` of paper, one viewport tall, sits above the bar, and the visible bar also carries a paper shadow upward. That covers the iPhone sliver above the bar. The skip link is clipped until keyboard focus. When the bar is visible it has a soft shadow, `0 1px 6px rgba(0, 0, 0, 0.06)`.

Menu rows indent 4px on hover only when the device actually hovers. A touch tap plays a 1 second indent that returns to zero. The neon `menu` on home smooth-scrolls to the pad, offset by the sticky bar (`src/lib/scroll-to.ts`), and writes the hash with `history.replaceState`. Reduced motion jumps instantly.

## The sign at night (home)

The home page is always night. The wall is laid in pieces, like a real one: each section of the home page sits on its own `.wall-region` (the block tile as its background, starting at a joint) with a stone band between pieces. `WallAlign` (`src/components/WallAlign.tsx`) makes each piece a whole number of block courses tall (the tile is 66px per course, 49.5px on phones, set as `--wall-course`) and the section's content is centred in it, so every row of blocks ends cleanly at a band and each section has equal space above and below. It only sets `min-height` and re-runs when the layout changes. The stone bands are real elements (`src/components/StoneBand.tsx`, `public/textures/stone-band.svg`) placed between the sections in `src/app/page.tsx`, so they always land at a section break. The wall is a painted white cinder-block tile (`public/textures/block-wall.svg`, on `.wall-region` in `globals.css`; every page has it (`.wall-page`, which `WallAlign` also keys on); a wash of the paint color sits over it, heavy behind the content column and lighter at the sides on desktop. Tune the alpha values if it needs to be louder or quieter).

Lighting. With the lights on, the whole page is lit and readable, with warm cones under the two barn lamps at the ends of the sign (`SignLamps.tsx`; the board is capped at 46rem wide so it reads as a sign on the wall), a red halo around the neon pie, and the neon reservations lettering (`ReserveSign.tsx`: hand-drawn typewriter-slab tube paths to match the site type, lit like the pie; the link is the lettering itself).

**The two barn lamps are the switch.** Each lamp is a real button (keyboard and screen readers get it too) with a pointer cursor, a small sway on hover, and the same sway on its own a second after the page loads and every 6 seconds after (the hint that they are switches). It stops for the rest of the browser session as soon as a visitor uses a lamp (`data-lamps-used` on `<html>`, set in `src/lib/lights.ts`), and is not shown for reduced motion; tapping either one turns every lamp off, and again turns them back on. Nothing else on the sign toggles the lights. With the lamps off, the bulbs and cones go dark and `NightVeil` (`src/components/NightVeil.tsx`) fades a cool moonlight tint over the whole page, leaving only the two neon signs lit (the pie and the reservations lettering never go out) plus a faint moon at the top right. For the neon, the veil keeps a tight cutout around each sign's tubes and adds a red glow drawn from the same tube shapes (the pie's rings, the letters) at three blur widths, added on top of the dark with a screen blend (`.night-glow`), so the light wraps the shapes with no pale patch. Dark text stays dark because the tint only multiplies. The choice is remembered for the browser session (`src/lib/lights.ts`, on `<html data-lights="off">`) and the fade runs on a registered CSS number, `--lamps`.

**The strips.** The paper strips have real torn edges: each gets its own tear from `src/lib/tear.ts` (seeded by the strip's key, so it is stable between visits), a thin whiter fibre fringe along the tear, a faint curl of light, and on some a soft crease (`.strip::before` / `::after`). Three of them are links: "pizza, wine & cocktails" goes to `/menu`, and "opens at…" and the street address go to `/visit` (so does the special-date notice strip when it shows); the name strip is not a link. The clickable area is the strip itself, which drifts with the cursor, so it moves with the paper.

The teal board starts and ends on a rib (no trim; `SignStrips` locks its height to whole rib periods minus the last gap). The board, the lamp cones and the pie's halo are CSS in `globals.css`; the pie's halo flickers on the tube's schedule. Everything is static under reduced motion. The pie mark itself is untouched. There is no link between these lights and the opening hours.

## Neon sign

Do not reshape the mark. The paths in `src/marks/pie-mark.svg` and `src/marks/pie-geometry.ts` are locked. `PieMark` draws that geometry at `WEIGHT` 1.125 (strokes 12.5% heavier than the locked widths). Color and glow are a style on top of the paths.

The hero is layered: a glass stroke (reds from `#ff2a30` through `#f2161e`) with a stacked gaussian glow, a filament core (`#ffd6d0` / `#ffc4bc`) that shimmers, a cool specular (`#f7fcff`) plus a white glint (`#fff`) on the ring, and a separate dark flicker (`#2a0408`) on the slice and crust only. The ring does not flicker. The flicker is a short step-end flash of a dark stroke, peaking around 5–6% opacity, so the slice and crust stay near 93–95% of full brightness. It runs on an 8.5s cycle. The burst sits about three quarters through that cycle, and a negative delay makes the first flash land 2 seconds after load. The glint is its own 10.5s trip around the ring.

The specular follows the pointer on desktop and device tilt when the browser already provides it, up to about 1.1px (`PieLight`, `--pie-lx` / `--pie-ly`). Touch moves do not drive it. The hero ring is centered with margin on `.pie-mark-home`, not a transform, so the slice-out entrance can keep its own translate. The little mark in the header and sticky bar does not shimmer, glint, or flicker.

`prefers-reduced-motion` turns the sign animations off, including flicker, glint, shimmer, and the light follow.

## Motion

Shipped in pull request 27. Transforms and opacity only. No animation library.

- Menu groups, the photo strip, visit info, and story blocks fade in and rise 10px over 460ms, with a short stagger. Each one runs once, through an `IntersectionObserver` in `src/components/Reveal.tsx`. The hero and the neon are not in that set. Without JavaScript, a `noscript` style keeps those blocks visible.
- The sticky bar slides down and fades in over 250ms, and slides back up when it hides. The paper cover above the bar stays.
- Bracket buttons use the 2px nudge described above. The menu-row tap still lasts one second.
- The photo strip drifts on its own. Tapping or clicking a photo does nothing; only a sideways drag or swipe holds the drift, which picks up again a moment after the strip stops moving.
- The photo strip is a horizontal scroll-snap row (`scroll-snap-type: x mandatory`, `scroll-behavior: smooth`). A drag coasts, then settles on a frame.
- Client route changes fade the new view in over 230ms, starting around 42% opacity so the page does not flash empty. The first load does not play that fade (`src/app/template.tsx`).

Reduced motion disables the new transitions, the route fade, the bracket nudge, and smooth scrolling. Snap on the photo strip can remain. Content is visible immediately.

## Changelog, pull requests 6–27

Merged to `main`. Numbers are the GitHub pull requests.

| PR | What changed |
| --- | --- |
| 6 | Tidied the layout and matched the header mark to the shop’s neon sign. |
| 7 | Removed the no-reservations line from the site. |
| 8 | Removed that policy from the research brief. |
| 9 | Added the Toast Tables reservation link. |
| 10 | Ended the sign band on a full stripe and stacked the footer links. |
| 11 | Made the Our Story photo editable in Sanity, with hotspot and alt text. |
| 12 | Timed the neon flicker against the glint, three quarters through the streak. |
| 13 | Kept the flicker on that three-quarter point of the streak. |
| 14 | Started the first flicker two seconds after load. |
| 15 | Grouped the footer and showed `@favoritesonnyc`. |
| 16 | Combined food and wine onto `/menu`, and made iOS Safari body type heavier. |
| 17 | Made inner-page nav the same bracket links as home. |
| 18 | Renamed the home reserve link to `[ reservations ]`. |
| 19 | Added a faint shadow on the sticky bar while it is visible. |
| 20 | Made a menu-row tap indent, then return after one second. |
| 21 | Tried to cover the gap above the sticky bar. Not enough on a real iPhone. |
| 22 | Extended the bar’s paper background upward and hid the skip link until keyboard focus. |
| 23 | Simplified visit: no footer, Instagram, `[ book a reservation ]`, one paragraph, then the photo. |
| 24 | Dotted underlines on inline text links, not on bracket buttons. |
| 25 | Smooth-scrolled the menu jump links, with the heading clear of the sticky bar. |
| 26 | Matched the color under the footer to the page, including the home safe area. |
| 27 | Added the motion system above. Left the neon animation alone. |
