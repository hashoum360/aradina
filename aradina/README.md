# أراضينا | Aradina

An independent bilingual website for Egyptian strawberry and broccoli export inquiries. The editable project lives under aradina/ on the aradina-site branch of hashoum360/aradina. It does not deploy to Pages.

## Try the site

Extract deliverables/Aradina.zip and open index.html. For a local HTTP preview run `python3 -m http.server 8080` in the extracted folder.

## Build from source

Run these commands inside this folder with a C++17 compiler, Python 3 and Chromium dependencies available.

```sh
python3 build.py
python3 audit.py
python3 -m pip install playwright
python3 -m playwright install chromium
python3 test_ui.py
python3 verify.py
```

The renderer and browser viewer are adapted from [SAQL](https://github.com/Pythonation/saql-3d-stores). See LICENSE-SAQL. Both crops use original procedural meshes defined in product.cpp. Camera and variant settings live in views.json and greens.json. The build produces generated/build.json with asset provenance. The browser uses WebGL 2 and falls back to stills from the same native renderer. Google Fonts are optional.

## Before accepting inquiries

Set salesEmail in aradina.js to a verified business address to enable the mail client link. Currently users can copy or download their request. Nothing is transmitted automatically. Only crop selections, format and quantities are saved in local storage. Requested formats and quantities remain subject to availability. Confirm contact details, the English name and product specifications before publishing.

## Reference and visual review

[The supplied SAQL skill](https://github.com/hashoum360/aradina/tree/715e24f06557063901eadf69426509caae95fe5c/3d/skill) and its [studio guide](https://github.com/hashoum360/aradina/blob/715e24f06557063901eadf69426509caae95fe5c/3d/skill/references/studio-polish.md) are the reference for this build. The original audit.py, verify.py and engine/saql.hpp remain unchanged. The project extends build.py and native.py to render two independent meshes and adapts both renderers to the crops.

Run `python3 review.py` after the regular tests. An optional argument points to an extracted earlier Aradina index.html for a side-by-side comparison. The archived comparison in deliverables/review documents the original visual review. The self-contained workflow runs against the current build. Review captures and frame timings live in ../previews/review, outside the web root. Measurements are for headless Chromium in CI. The 390 px tests simulate a mobile viewport.

Run `python3 verify.py` from this folder to regenerate generated/browser.json. Inspect generated/build.json for the source and image hashes.
