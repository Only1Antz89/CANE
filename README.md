# CANE

A promotional website for CANE fresh-pressed sugarcane juice, with a rotating 3D bottle, scroll-driven cane-to-bottle illustration, and three flavours: pure cane, lime & ginger, and Sobrello.

## Pages

- `/` — CANE at Surrey Street Market, sample invitation and customer photography
- `/flavours.html` — interactive product showcase and Sobrello feature
- `/our-roots.html` — brand story and market photography
- `/find-your-cane.html` — address, opening hours, directions, and embedded Google Map

## Run locally

From the repository root:

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4173. There is no build or installation step. Vercel serves `dist/` using the included `vercel.json` configuration.

## Implementation

Static HTML, CSS and JavaScript with a locally bundled Three.js 0.170.0 module. Includes responsive layouts, keyboard-operable flavour controls, reduced-motion support and a CSS bottle fallback. The 3D bottle is an illustrative model based on CANE photography and branding.

Google Maps requires an internet connection. Instagram and directions buttons link to external services.

## Assets

Photos and logo: CANE Instagram archive supplied for this project, https://www.instagram.com/drinkcaneuk/ . Brand assets remain the property of their respective owner.

Three.js: MIT licensed, https://github.com/mrdoob/three.js . See `dist/assets/three-LICENSE.txt`.
