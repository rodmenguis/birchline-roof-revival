# Roof rejuvenation dealer one-page site

Static site built from one config file. Demo: the dealer shown is made up and the form sends nothing.

## New dealer

1. Copy `dealer.json` to `newdealer.json` and change the values (names, legal entity, address, phone, email, counties, towns, colours, domain, policy date).
2. `node build.js newdealer.json docs` (needs Node 18+, no packages).
3. Check the pages, then push to a new repo with GitHub Pages serving `/docs`, or upload `docs/` to any static host.

Before going live for a real dealer: connect the form to their CRM, set `"demo": false`, remove the `noindex` line in `build.js`, confirm the service area against their agreement, and have the privacy policy and terms reviewed.

## Photos (Pexels License, free for commercial use, downloaded 2026-12-24)

Stock photos, not this dealer's jobs and not before and after results.

- `hero`: https://www.pexels.com/photo/3935333/
- `roof-aerial`: https://www.pexels.com/photo/19640443/
- `neighbourhood` (cropped): https://www.pexels.com/photo/1486785/
- `shingles-closeup` (cropped): https://www.pexels.com/photo/37677394/

## Hero video (optional)

`heroVideo` in `dealer.json` (`mp4`, `webm`, `poster`, paths under `src/assets`) puts a looping muted background video in the hero from 700 px wide, unless reduced motion is on. Remove the field to keep the still photo.

Demo clip: "Driving near suburban homes", Coverr (no individual author named on the page), https://coverr.co/videos/driving-near-suburban-homes-gbyxskspg9, Coverr License (https://coverr.co/license, free for commercial use, credit not required), downloaded 2026-12-24 from cdn.coverr.co. Edited: letterbox cropped, cut to a 10 second crossfaded loop, audio removed. The poster is its first frame.

## Fonts and icons

Cormorant (headings), Pinyon Script (accent phrases) and Instrument Sans (body and UI), all SIL Open Font License, self hosted. Sources in `CREDITS.md`.

Icons: Line Awesome by Icons8 (https://github.com/icons8/line-awesome), MIT or Good Boy License.

## Measured swap time

2026-12-24, one run with a second made-up dealer (one county, five towns, new colours): 4.6 seconds from starting to write the config to a finished build, with an AI assistant writing the config; the build step alone took 0.34 seconds. Zero first-dealer strings were left in the output HTML and CSS. A person typing the values by hand, checking the pages and deploying would take longer; that was not timed. Stock photos were reused.
