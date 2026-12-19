# Notes for coding tools

Read `docs/DECISIONS.md` first: it explains how the site is built and why.

## Rules

1. Keep the email address in `js/looks.js` in its split, reversed form. Don't turn it into a plain string or a `mailto:` link in the HTML.
2. Every business, number, project and price is fictional and labelled as a sample. Don't add real companies, reviews or testimonials.
3. Don't add analytics, tracking, cookies or a server-side form endpoint.
4. Keep scripts in files: the security policy blocks inline scripts.

## Map of the code

| File | What it does |
| --- | --- |
| `index.html` | The page. Text with `id="t-..."` is swapped per business by `js/site.js`. |
| `styles.html` | All seven styles side by side; follows `?biz=`. Its script is `js/gallery.js`. |
| `css/style.css` | Base layout, one variable block per style (`[data-look=...]`), the Customize panel and the pitch section. |
| `js/looks.js` | Loaded in `<head>`. Styles list, `?look=`/`?biz=`/`?house=` handling, the Customize panel, name/logo/color tryout, and the send step (`IHB_SEND`). |
| `js/industries.js` | The seven fictional businesses: every word, service, timeline step, project and form option. |
| `js/site.js` | Renders the chosen business into the page, video handling, scroll reveal. |
| `js/house.js` | The procedural house (construction, and the backdrop for landscaping). |
| `js/scenes.js` | The other 3D scenes: yard, tree job, plumbing, electrical, shop, equipment lot. |
| `js/walkthrough.js` | Renderer, orbit/walk/tour controls, phases, scene switching (`window.ihbScene`), quality drop, fallback. |
| `vendor/three.min.js` | three.js r158 (MIT), vendored on purpose. |
| `media/jobsite.mp4` | Sample jobsite clip, used by the construction business only. |

## Checks before you push

- Open the page with `?biz=` set to each business and `?look=` set to each style; switch both from the Customize button.
- Try Walk and Tour in every scene; the tour must not pass through objects.
- Each scene's settings are in its `view` object in `js/scenes.js`: `roof: true` only where a roof can really be hidden, `intro` for the opening camera move, `stops` for the tour.
- Turn off WebGL (or use a browser without it) and confirm the fallback shows.
- On a phone: joystick, drag-to-look, Expand, and the video playing inline.
- After pushing, check that the CodeQL run has no new findings.
