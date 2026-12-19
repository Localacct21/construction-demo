# Ironbark Hollow Builders (demo site)

A proof-of-concept website for a construction company, built to show prospective clients what a modern builder's site can do. **Ironbark Hollow Builders is a fictional company.**

## Features

- **3D walkthrough in the browser** (three.js): orbit the house, walk through it, or take a guided tour.
- **Construction stages**: switch between foundation, framing and finished, or press "Build it" for a timelapse.
- **Works on phones, tablets and desktops**: touch joystick and drag-to-look on mobile, WASD/arrow keys and mouse on desktop, an Expand button for full-screen viewing (including iPhone), automatic quality drop on slow devices, and a floor-plan fallback where WebGL is off.
- Services, typical timeline, sample projects (tap one to recolor the 3D house), a jobsite video section and a demo estimate form that sends nothing.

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
