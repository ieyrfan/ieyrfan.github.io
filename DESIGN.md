# irfanrizal.my design notes

## Idea

The hero photograph sets everything: deep sky for text, pale sky for the one tinted band, cloud white for the page. Scrolling on the home page flies the camera down into the cloud, and the page slides up over it. The dive runs on the compositor (`animation-timeline: scroll()`), with `site.js` as the fallback; don't move it back into the shader, it stutters on phones. The home page then introduces Irfan before it shows any project.

Four projects have a drawing that explains them (`#sceneTemplates`, `.scene`). On wide screens one panel stays beside the list and changes with the row in the middle of the window; on phones each drawing sits above its project. The numbers in them match the project pages.

The sky is live. `sky.js` draws the photograph through a WebGL shader: the clouds drift, and the light follows the time and weather in the visitor's city. The city comes from the browser's time zone, so nobody is asked for permission; "Use my location" is optional. Weather is from Open-Meteo. The same canvas moves behind the contact section when that comes into view, turned over so you look up at the clouds. Text on the sky switches between navy and white (`data-sky`) and must stay at 4.5:1 or better in every sky. Without WebGL the plain photograph shows; with reduced motion the sky is a still frame.

## Rules

- One typeface, Manrope. Hierarchy comes from size, weight and space.
- Rows with hairlines, not cards. FunCloud is the only project with its own band and diagram.
- Copy is first person and specific. A number appears only if the project README or résumé backs it.
- No pretend system messages, section numbers, uppercase eyebrow labels or status pills.
- Each kind of content has its own movement: the introduction darkens word by word with the scroll, the study path draws itself, headings rise from behind their baseline, list hairlines draw across, the FunCloud diagram plays once when it is reached, and a project’s name travels from the list to its page. Movement never hides content for good: without `.motion` (set by `site.js`) everything is visible. `prefers-reduced-motion` turns all of it off.
- Text is at least 14px and meets 4.5:1 contrast on flat backgrounds.

## Files

- `index.html`: every page's markup. `data-on` lists the routes a block belongs to.
- `site.css`: all styles.
- `sky.js`: the home page sky, its weather and its controls.
- `site.js`: project, skill and lab content, routing, search, the diagram.
- `analytics.js`: FunCloudSOC monitoring and consent-gated Google Analytics.
- `build-routes.ps1`: copies `index.html` to each route with its own title and description. Run it after every edit to `index.html`.

`style.css`, `portfolio-v*.css`, `neumorphism.css`, `modern.css`, `certifications-neu-preview.css`, `script.js` and `polish.js` belong to earlier designs and are no longer loaded.

After changing `site.css`, `site.js`, `sky.js` or `analytics.js`, raise its `?v=` number in `index.html` (and `404.html` for the stylesheet), then run the build script.
