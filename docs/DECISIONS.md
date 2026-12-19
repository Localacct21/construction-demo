# How this site is built, and why

## What it is

A one-page demo website for small local businesses. It has two parts:

1. **The demo business.** Everything from the header down to the contact form belongs to a fictional business. Its contact form is part of the demo: it checks the fields and shows a thank-you note, but sends nothing.
2. **"Want a website like this for your business?"** The section above the footer is for people shopping for a website. They pick a business type and a style, can try their own name, logo and color, and send that pick to the site designer.

Keep these two parts separate. All businesses, phone numbers (555 numbers), projects, prices and figures are made up and labelled as samples.

## Key choices

- **Static site, no build step.** Plain HTML, CSS and JavaScript, so it runs on GitHub Pages and from any web server.
- **three.js is vendored** (`vendor/three.min.js`, r158) and loaded as a plain script, so the site doesn't depend on a CDN or a bundler.
- **3D is drawn in code.** The house (`js/house.js`) and the other scenes (`js/scenes.js`) are built from simple shapes, so there are no model files or licenses to track and the download stays small. A scene is only built the first time it is shown.
- **One page, many businesses.** All text for each business is in `js/industries.js`. `js/site.js` renders the chosen one into the page. Elements with `id="t-..."` are the swapped text.
- **Styles are CSS variables.** Each style is a `[data-look=...]` block in `css/style.css`, plus its name, swatches, Google Fonts and 3D colors in `IHB_LOOKS` in `js/looks.js`. Text contrast meets WCAG AA (4.5:1) in every style.
- **State lives in the address.** `?biz=`, `?look=` and `?house=` choose the business, the style and a sample project's colors, so every combination has its own link. `pick=1` scrolls to the send form.
- **Works on phones and desktops.** Touch joystick and drag-to-look, WASD/arrow keys and mouse, pinch and +/- zoom, an Expand button (real fullscreen, or a fixed overlay on iPhone), inline video, and an automatic quality drop on slow devices.
- **Fallback without WebGL.** The viewer shows a floor plan (house and yard) or a drawing (other scenes) with a short explanation.
- **Video.** `media/jobsite.mp4` plays in the "On site" section and behind the hero, for the construction business only. Other businesses show a box where visitors can preview a clip from their own device. The hero clip is skipped for reduced-motion and data-saver users.
- **Motion.** Reveal animations, the ticker and count-up numbers turn off under `prefers-reduced-motion`.

## The 3D scenes

Each scene builder in `js/scenes.js` returns `groups`, `colliders`, `mats` (with an `orange` accent material that follows the style), `roomAt`, `onSlab`, `dims` and a `view` object, and may add `tick` and `reset`. The `view` object holds:

- `orbit`: the starting camera.
- `walk`: where walk mode starts.
- `intro`: an optional opening camera move (for example, electrical starts on a close-up of the breaker panel, plumbing on the main shut-off).
- `stops`: the guided tour. Tour paths must stay clear of the colliders; check them in Node by building each scene and walking the path.
- `roof`: `true` only where a roof can really be hidden (the construction house). The Roof button is hidden elsewhere.

Floating name tags fade out when the camera gets close, so they don't cover what they name.

## Send step

`IHB_SEND` at the top of `js/looks.js` picks the route:

- `email`: opens the visitor's email app with their pick filled in. The address is stored as reversed pieces and put together only when Send is tapped, so simple bots reading the page don't find it. Keep it in that form. This is not real protection: anyone reading the code can put it together.
- `code`: the visitor copies a short summary and sends it however they like.
- `form`: posts the pick to a form service URL in `formAction`. Add that host to `connect-src` in the security policy (see below), or the request will be blocked.

The message lists the business type, style, a link that reproduces the pick, a short code (for example `IHB-RETAIL-COASTAL`) and what the visitor typed. It is also copied to the clipboard. A picked logo is shown with an object URL and never uploaded.

## Security

- **CodeQL** runs from `.github/workflows/codeql.yml` on pushes to `main`, pull requests and weekly, with the `security-extended` checks. `vendor/` is skipped. Results are in the Security tab and are also printed in the run log. Dependabot (`.github/dependabot.yml`) keeps the workflow's actions up to date. The site has no package manager.
- CodeQL reports two `js/xss-through-dom` warnings, for the picked logo (`js/looks.js`) and video (`js/site.js`). They are false positives: the value is a `blob:` link made by the browser from a file the visitor chose. Both places only accept image or video files and only a `blob:` link or the bundled clip.
- **Content security policy** (a meta tag in `index.html` and `styles.html`): scripts only from this site; styles and fonts from this site and Google Fonts; images and video from this site or the visitor's own files; no plugins. Inline scripts are blocked, which is why the gallery script is in `js/gallery.js`.
- `?biz=` must be letters only, because it is used in links and in the email.
- Typed names are inserted with `textContent`. Everything inserted with `innerHTML` comes from the site's own files and is escaped.

## How to add things

- **A style:** add a `[data-look=yourid]{...}` block in `css/style.css` (copy an existing one and set every variable), then add an entry to `IHB_LOOKS` in `js/looks.js` with its name, mood line, swatches, Google Fonts query and 3D colors. Check text contrast.
- **A business type:** add an entry to `IHB_INDUSTRIES` in `js/industries.js` (copy one; every field is used). Point `scene` at an existing scene, or add a builder to `js/scenes.js` as described above.
- **A different send route:** edit `IHB_SEND` at the top of `js/looks.js`.

## Running and deploying

There is no build step. To run it locally, start a web server in the repo folder, for example `python3 -m http.server 8000`, and open `http://localhost:8000`.

The site is served by GitHub Pages from the `main` branch, folder `/`. Pushing to `main` redeploys it in a minute or two.
