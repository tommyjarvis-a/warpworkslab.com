# Warp Works Lab — Coming soon

Version **0.5.0**. A local, single-page static website for Warp Works Lab. Tagline: **BUILD · CREATE · MAKE**.

Plain HTML and CSS with a small amount of vanilla JavaScript for offline support. No build step, framework, forms, analytics, cookies, or third-party requests. The page defaults to light mode and follows the visitor's dark-mode preference. Motion stops when reduced motion is requested.

## Copy

The headline is "Built in the lab. Coming soon." and the subline is "Design, engineering, and fabrication." Below the subline is a contact link to hello@warpworkslab.com. Edit the content between the start and end copy comments in index.html, and update the description metadata and web manifest when changing descriptions.

Below the hero, the page previews 3D-printed products, a 3D printing service, and optional lab gear. Everything is coming soon; the page has no prices, forms, or purchasing options.

## Remove the merch block

Delete the single section with id="merch" from index.html. Its stylesheet link is inside that section, and assets/merch.css styles only that block. You can also delete the unused assets/merch.css afterward. No other section depends on it, and the tests pass with or without it. Update CACHE_NAME in sw.js when publishing the change so returning visitors receive the updated files.

## Swap the header logo

The header wordmark is the single img.wordmark element in index.html. Its default image is assets/brand/wordmark-ink.svg. The adjacent source element supplies assets/brand/wordmark-white.svg for dark mode. Replace both references, or remove the surrounding picture wrapper and dark-mode source if the replacement is one adaptive image.

## Run locally

```sh
python3 scripts/serve.py --port 8766
```

Open http://127.0.0.1:8766/. Any static web server also works, for example `python3 -m http.server 8766`; the included server adds gzip compression. Serve over HTTPS or localhost for the service worker to work.

## Test

```sh
python3 tests/test_site.py
python3 tests/test_site.py --shots <shots-folder>
gitleaks detect --source . --no-banner
```

The browser tests use Python Playwright and Google Chrome.

## Updating

- The wordmark and patch are unchanged SVG artwork from the Warp Works Lab brand kit. Keep their proportions, colors, minimum sizes, and clear space.
- When changing cached files, update `CACHE_NAME` in `sw.js` so returning visitors receive the new files.
- Social preview metadata points to `https://warpworkslab.com/og-image.png`.

## Install

After visiting the published site in Safari, choose **Share → Add to Home Screen**. Other browsers offer an Install or Add to Home Screen option. The page works offline after the first complete visit.

## ESP32-S3 build guide

The build guide is under Engineering & Design at `/engineering/esp32-rgb-bridge/` and is listed in the sitemap.

## Custom engineering tools

The hosted tools are at `/tools/pdf-3d-extractor/`, `/tools/image-to-dxf/` and `/tools/pdf-to-cgm/`. `/tools/` redirects to `/engineering/#tools`. The tool pages are marked noindex and are not in the sitemap.
