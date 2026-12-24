# irfanrizal.my design notes

## Idea

The hero photograph sets everything: deep sky for text, pale sky for the one tinted band, cloud white for the page. Scrolling on the home page flies the camera down into the cloud, and the cloud becomes the page. That is the only scroll effect on the site.

## Rules

- One typeface, Manrope. Hierarchy comes from size, weight and space.
- Rows with hairlines, not cards. FunCloud is the only project with its own band and diagram.
- Copy is first person and specific. A number appears only if the project README or résumé backs it.
- No pretend system messages, section numbers, uppercase eyebrow labels or status pills.
- Motion answers the visitor: the cloud follows the scroll, and the FunCloud diagram runs when its button is pressed. `prefers-reduced-motion` turns both transitions and the cloud zoom off.
- Text is at least 14px and meets 4.5:1 contrast on flat backgrounds.

## Files

- `index.html`: every page's markup. `data-on` lists the routes a block belongs to.
- `site.css`: all styles.
- `site.js`: project, skill and lab content, routing, search, the diagram.
- `analytics.js`: FunCloudSOC monitoring and consent-gated Google Analytics.
- `build-routes.ps1`: copies `index.html` to each route with its own title and description. Run it after every edit to `index.html`.

`style.css`, `portfolio-v*.css`, `neumorphism.css`, `modern.css`, `certifications-neu-preview.css`, `script.js` and `polish.js` belong to earlier designs and are no longer loaded.

After changing `site.css`, `site.js` or `analytics.js`, raise its `?v=` number in `index.html` (and `404.html` for the stylesheet), then run the build script.
