# Small-business website demo

A demo website shown to prospective clients: business owners who want a site like this for themselves. One page, seven fictional businesses, seven complete styles, a 3D scene for each business, and a way for the visitor to send their pick to the site designer. **Every business on it is fictional.**

Live: https://localacct21.github.io/construction-demo/ · All styles side by side: `styles.html`

**Working on this repo?** Read [`docs/DECISIONS.md`](docs/DECISIONS.md) (how it's built and how to add styles, businesses and scenes) and [`AGENTS.md`](AGENTS.md) (a short checklist).

## Features

- **3D in the browser** (three.js): orbit, walk or take a guided tour of each business's scene. Construction also has foundation, framing and finished stages and a "Build it" timelapse.
- **Works on phones, tablets and desktops**: touch joystick and drag-to-look on mobile, WASD/arrow keys and mouse on desktop, an Expand button for full-screen viewing (including iPhone), automatic quality drop on slow devices, and a fallback picture where WebGL is off.
- Services, typical timeline, recent work, a video section and each business's own demo contact form (it sends nothing).

## Business types

Seven fictional businesses share the same site: Construction (Ironbark Hollow Builders), Landscaping (Fernhollow Landscapes), Tree services (Highline Tree Care), Plumbing (Copperline Plumbing), Electrical (Brightwire Electric), Retail (Maple & Main Outfitters) and Sales (Ridgeback Equipment Sales).
Each one swaps the words, services, timeline, projects and contact form, and gets its own 3D scene (`js/scenes.js`): the house, a finished yard, a tree job with a bucket truck, chipper and stump grinder, a whole-house plumbing cutaway from the water main to the sewer, a garage that starts on a close-up of the breaker panel and pulls back as power reaches each outlet and light, a shop floor, and an equipment lot. Every scene has orbit, walk and guided-tour modes.
Pick one from the **Customize** button, or link to it with `?biz=landscaping` (combine with `&look=coastal`). The content lives in `js/industries.js`.

## Styles

The site comes in seven complete looks: Hi-Vis (original), Heritage, Coastal, Blueprint, Luxe, Job Site and Timber.
Each one changes colors, fonts, layout and the 3D model's palette; the content, walkthrough and video stay the same.

- A **Customize** button on every page switches business type and look on the spot, and lets visitors try their own business name, logo and brand color (kept on their device).
- Every look has its own link, for example `index.html?look=coastal`. Add `&house=2` to carry a sample project's house colors.
- `styles.html` shows all seven side by side.
- **Want a website like this?**: a section above the footer sends the visitor's pick (business type, style, preview link, a short code like `IHB-RETAIL-COASTAL`, their name, business and note) by the route set in `IHB_SEND` at the top of `js/looks.js`: `email` (opens their email app; the address is assembled only on tap), `code` (copy to clipboard) or `form` (posts to a form service URL).

The looks live in two places: their colors and fonts as CSS variables in `css/style.css`, and their names, swatches and 3D colors in `js/looks.js`.

## Run it

It is a plain static site with no build step. Open `index.html` through any web server, for example:

```
python3 -m http.server 8000
```

## Jobsite video

The construction business plays `media/jobsite.mp4` in the "On site" section and behind the hero headline. To use another clip, replace that file (MP4, H.264, under about 20 MB) or change `data-src` on the `vid` and `hero-vid` video tags in `index.html`. The other businesses show a box where visitors can preview a clip from their own device.

Only use footage you shot yourself or clips whose license allows it.

## Credits

- Site, 3D scenes and drawings made in code by Localacct21.
- [three.js](https://threejs.org) r158, MIT license (see `vendor/THREE-LICENSE.txt`).
