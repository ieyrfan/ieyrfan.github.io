# irfanrizal.my design notes

## Idea

One world under the visitor's real sky. The home page starts above the clouds, dives through them, introduces Irfan, then flies over a sea where every project is an island. A small seaplane travels along. The projects page is the map of all nine islands, and the inner pages have islands of their own.

The sky is live. `sky.js` draws a photograph of clouds through a WebGL shader; the light follows the time and weather in the visitor's city, and the sea takes its colour from it (`--sea`). The city comes from the browser's time zone, so nobody is asked for permission; "Use my location" is optional. Weather is from Open-Meteo. The dive runs on the compositor (`animation-timeline: scroll()`), with `site.js` as the fallback; don't move it into the shader, it stutters on phones.

There is one 3D canvas (`.world`). It moves between places on the page: the hero, the voyage, the map, a project's header, the skills panel, the inner page headers and the contact sky.

## Rules

- Each island explains its project: the FunCloud shop is defaced, shielded and put back; DataSentinel covers a form; the posture audit turns 43 of 55 containers white; one Omniverse lighthouse takes over from the other. If an object doesn't explain something, leave it out.
- One typeface, Archivo, wide for headings. Hierarchy comes from size, weight and space.
- Rows with hairlines, not cards.
- Copy is first person and specific. A number appears only if the project's own records or the résumé back it.
- No pretend system messages, section numbers, uppercase eyebrow labels or status pills.
- Movement never hides content. With `prefers-reduced-motion` the islands are still pictures and flying is switched off. Without WebGL (`html.flat`) flat drawings replace the islands.
- Text on the sky switches between navy and white (`data-sky`) and must stay at 4.5:1 or better in every sky.

## Files

- `index.html`: every page's markup. `data-on` lists the routes a block belongs to.
- `site.css`: all styles. `site.js`: content, routing, search, skills, the diagram.
- `sky.js`: the sky, its weather and its controls.
- `src/`: the 3D world. `world.js` runs it, `islands.js` and `objects.js` hold the projects, `places.js` the inner pages, `sea.js` the water, `cable.js` the cables. `world.js` in the root is the built file; don't edit it.
- `analytics.js`: FunCloudSOC monitoring and consent-gated Google Analytics.
- `build-routes.ps1`: copies `index.html` to each route with its own title and description.

## Building

After editing `src/`, with `three@0.188` and `esbuild` installed:

    npx esbuild src/world.js --bundle --minify --format=esm --legal-comments=eof --outfile=world.js --allow-overwrite

After editing `index.html`, run `build-routes.ps1`. After changing a style or script, raise its `?v=` number first (`world.js` has its number in `site.js` and `404.html`).

`style.css`, `portfolio-v*.css`, `neumorphism.css`, `modern.css`, `certifications-neu-preview.css`, `script.js` and `polish.js` belong to earlier designs and are no longer loaded.
