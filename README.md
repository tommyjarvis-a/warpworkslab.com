# Warp Works Lab

Version **0.6.11**. The static website for Warp Works Lab, published at **https://warpworkslab.com**. Tagline: **BUILD · CREATE · MAKE**.

Plain HTML, CSS, and JavaScript. No build step is needed to serve the published files. There are no analytics, cookies, or third-party requests. The site pages follow the visitor's dark-mode preference by default. The Theme control in the site menu and phone menu offers System, Light and Dark. Both menus share the same saved choice and plain styling, with an amber underline on the selected, hovered or focused option. The phone Theme control stays at the top of the open menu, and choosing a theme leaves the menu open. An explicit light or dark choice is saved only in local storage under warpworkslab-theme; choosing System removes that entry and follows the system setting; the tools use a light theme. The homepage artwork and its full-width extension follow the active light or dark theme. The homepage DIY card and the ESP32 card on the DIY page use the same light and dark ESP32 cover illustration as the ESP32 guide. Motion stops when reduced motion is requested.

## Pages

| Path | Content |
|---|---|
| / | Homepage |
| /3d-printing/ | 3D printing service and upcoming printed products |
| /engineering/ | Engineering and design services and browser tools |
| /diy/ | DIY build guides |
| /shop/ | Upcoming products from the lab |
| /diy/esp32-rgb-bridge/ | ESP32-S3 RGB bridge build guide |
| /tools/pdf-3d-extractor/ | Extract 3D models from PDF, U3D, and PRC files and export CAD files |
| /tools/image-to-dxf/ | Trace PNG, JPG, or WebP images into DXF curves |
| /tools/pdf-to-cgm/ | Convert PDF drawings into CGM vector files |

The site has no prices, forms, or purchasing options. Contact: hello@warpworkslab.com.

## Custom engineering tools

The tools run entirely in the browser and do not upload files. /tools/ redirects to /engineering/#tools. The tool pages are searchable and listed in the sitemap. The /tools/ redirect itself is marked noindex and is not in the sitemap. See each tool's THIRD_PARTY.md file for third-party licenses.

The 3D PDF Extractor stores export choices, viewer preferences, orbit mode, and a CAD component status flag in local storage under pdf3d-extractor.exportFlow, pdf3d-extractor.viewPrefs, pdf3d.orbitMode, and pdf3d.cadKernel. It also caches the CAD fitting component in pdf3d-cad-kernel-occjs-2.0.0-beta.b5ff984. Its files and passwords are not saved. The tool page lists these details under **Privacy and browser storage**. Image to DXF and PDF to CGM save no preferences.

Free for personal use. Commercial use requires a license. See the license terms at /engineering/#tool-license.

## ESP32-S3 build guide

The build guide is under DIY at /diy/esp32-rgb-bridge/ and is listed in the sitemap. /engineering/esp32-rgb-bridge/ redirects there.

The night photo of the RGB lights appears only in the body of this guide, below the two build options. All four sizes are precached for offline use.

All ESP32 guides share the cover illustrations in /assets/covers/esp32/. The guide title has a decorative SVG icon to its left, esp32-icon-{light,dark}.svg. The icon stays to the left of the title at every width. To replace the artwork, replace these SVG files under the same names. Cards use esp32-cover-card-{light,dark}-{320,480,640,1600}.webp (1600:714). Paired images follow the site theme. Both card images in each pair have the same alt text, while the decorative title icons have empty alt text; only the visible image is displayed. The service worker precaches both title icons and the 640 px card images, and uses the 640 px card images offline when another size is unavailable.

The homepage 3D printing, Engineering and Shop cards use /assets/covers/3dprinting/, /assets/covers/engineering/ and /assets/covers/shop/, with the same sizes and light and dark behavior as the ESP32 covers. Each category page has its matching decorative SVG icon beside the main heading.

The ESP32 guide links to the public firmware repository at https://github.com/tommyjarvis-a/esp32-rgb-bridge (html attribute data-firmware-repo="on").

## Run locally

~~~sh
python3 -m http.server 8766
~~~

Open http://127.0.0.1:8766/. Serve over HTTPS or localhost for the service worker to work.

## Updating

- Edit the HTML file for each page. Update the description metadata and web manifest when changing descriptions.
- The wordmark and patch are unchanged SVG artwork from the Warp Works Lab brand kit. Keep their proportions, colors, minimum sizes, and clear space.
- Preserve the light and dark image pairs when replacing a header logo.
- When changing published files, set CACHE_NAME in sw.js to a new value so returning visitors replace their offline cache. Tool pages, scripts, styles and manifests load from the network first and use the cache when offline or when the network takes more than 4 seconds to respond. Tool and guide assets are cached without query strings. Guide assets and tool images also refresh in the background while online. If the CAD fitting component changes, update KERNEL_TAG in sw.js to match tools/pdf-3d-extractor/recon/cad-export.js.
- Social preview metadata points to https://warpworkslab.com/og-image.png.

## Install

After visiting the published site in Safari, choose **Share → Add to Home Screen**. Other browsers offer an Install or Add to Home Screen option. Visited pages and cached files work offline.

## Credits

Steven Moran · Warp Works Lab. See [CREDITS.md](CREDITS.md) for brand artwork and fonts.
