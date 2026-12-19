# Ironbark Hollow Builders (demo site)

A proof-of-concept website for a construction company, built to show prospective clients what a modern builder's site can do. **Ironbark Hollow Builders is a fictional company.**

## Features

- **3D walkthrough in the browser** (three.js): orbit the house, walk through it, or take a guided tour.
- **Construction stages**: switch between foundation, framing and finished, or press "Build it" for a timelapse.
- **Works on phones, tablets and desktops**: touch joystick and drag-to-look on mobile, WASD/arrow keys and mouse on desktop, an Expand button for full-screen viewing (including iPhone), automatic quality drop on slow devices, and a floor-plan fallback where WebGL is off.
- Services, typical timeline, sample projects (tap one to recolor the 3D house), a jobsite video section and a demo estimate form that sends nothing.

## Styles

The site comes in seven complete looks: Hi-Vis (original), Heritage, Coastal, Blueprint, Luxe, Job Site and Timber.
Each one changes colors, fonts, layout and the 3D model's palette; the content, walkthrough and video stay the same.

- A **Styles** button on every page switches looks on the spot.
- Every look has its own link, for example `index.html?look=coastal`. Add `&house=2` to carry a sample project's house colors.
- `styles.html` shows all seven side by side.
- **Send my choice**: the visitor's pick (style, house colors, a short code like `IHB-COASTAL-H2`, the preview link and their note) goes out by the route set in `IHB_SEND` at the top of `js/looks.js`: `code` (copy to clipboard, the default), `email` (opens their email app) or `form` (posts to a form service URL).

The looks live in two places: their colors and fonts as CSS variables in `css/style.css`, and their names, swatches and 3D colors in `js/looks.js`.

## Run it

It is a plain static site with no build step. Open `index.html` through any web server, for example:

```
python3 -m http.server 8000
```

## Add real jobsite video

Put an MP4 (H.264, under about 20 MB) in `assets/`, then set it on the video tag in `index.html`:

```html
<video id="vid" playsinline muted loop controls preload="metadata" data-src="assets/site-footage.mp4"></video>
```

Only use footage you shot yourself or clips whose license allows it (for example the Pexels or Pixabay licenses).

## Credits

- 3D model drawn in code by Localacct21.
- [three.js](https://threejs.org) r158, MIT license (see `vendor/THREE-LICENSE.txt`).
