# Changelog

## 0.6.11 — 2026-12-30

- Add light and dark shipping box covers to the homepage Shop card and a matching icon beside the Shop page heading, and credit the cover artwork.
- Add light and dark covers to the homepage 3D printing and Engineering cards, and matching icons beside those category pages' headings.
- Shorten the ESP32 build guide to one action line per step, with additional instructions in expandable Details sections that work without JavaScript.
- Link to the Ecoeve ECO-W 199 ft light kit in the guide and shorten the explanation of why the bridge was built.
- Use the same plain Theme options in the phone Menu and the desktop site menu, with an amber underline for selected, hovered and focused options. The phone Theme control stays at the top of the open menu.
- Update the offline cache to 0.6.11.

## 0.6.10 — 2026-12-30

- Night photo moved from the DIY cards into the guide only.
- Add a shared ESP32 board illustration with light and dark versions to the homepage DIY card and the DIY page card, and a small decorative version beside the ESP32 build guide title.
- Keep all four sizes of the night photo available offline and clear caches saved by earlier versions.
- Use Brand's dedicated SVG icon beside the ESP32 guide title, and keep it beside the balanced title on phones.
- Make the homepage hero extend to both edges of wide windows in the active light or dark theme.
- Keep the accessible names of the wordmarks, the hero patch, the navigation home link and the ESP32 covers in both light and dark mode.

## 0.6.9 — 2026-12-30

- Add a light version of the animated homepage artwork, with the ink circular patch on a white panel.
- Switch the wordmark and patch images with the active theme in CSS on every site page.

- Give the desktop and phone menu buttons a plain style with an amber underline on hover and when open.
- Close the menus after following a link, including links to sections on the same page, and move focus to that section.

## 0.6.8 — 2026-12-30

- List three upcoming engineering services: Custom part design, Rapid prototyping, and CNC and metal parts, with an email contact.
- Replace the light and dark mode toggle with a Theme control offering System, Light and Dark in the desktop site menu and the phone menu. Choosing System follows the visitor's system setting again.
- Make the old /tools/ address redirect correctly when offline.
- Correct dark theme styles and tidy public file comments.

## 0.6.7 — 2026-12-30

- Add a light and dark mode toggle to the desktop site menu and the phone menu.
- Follow the visitor's system setting by default and save an explicit choice in local storage, applying it before the page is painted.
- Update the dark theme to the brand kit's dark palette.
- Make links in the site menu at least 44 px tall on touch devices.

## 0.6.6 — 2026-12-30

- Give all homepage cards the same default style and highlight a card on hover or keyboard focus. Match the Shop's first product card to the other product cards.
- Enlarge and space out the main navigation links.
- Center the homepage and shared inner pages within a 1440 px container on wide screens, and cap the hero logos.
- Add an optional site menu with links to existing sections, services, tools, DIY guides and contact.
- Add a photo of the ESP32-S3 board connected for flashing to the ESP32 build guide, available offline.
- Place the homepage "In the lab" text beside the four section cards from 1200 px, with an amber divider below the hero.

## 0.6.5 — 2026-12-29

### Changed

- The build guide's assembled kit description now reads "Flashed, in a printed enclosure, with a USB data cable."
- DIY, 3D printing, Engineering & Design and Shop now use their own page titles when shared.

### Fixed

- The old address of the build guide now redirects to the guide even when offline.
- The photos in the build guide and on the DIY and home pages are saved for offline use as soon as the site saves its files.
- A slow connection in one browser tab no longer makes another tab show saved copies of tool files.
- The site's offline storage now clears its tracking of saved files once requests finish, and does not keep tracking missing files.

## 0.6.4 — 2026-12-29

### Added

- Added DIY as its own section, with a homepage story beat and card, a /diy/ page, and DIY in the navigation.
- Moved the ESP32-S3 RGB bridge build guide to /diy/esp32-rgb-bridge/.

### Changed

- The homepage Engineering & Design text now points only to design services and custom tools.
- The four homepage cards are about the same height on desktop, with the DIY card beside the others.
- Engineering & Design now links to the DIY section instead of listing the build guide.
- /engineering/esp32-rgb-bridge/ redirects to the guide's new address.

### Fixed

- On desktop, the navigation logo and links on inner pages now line up with the page content.
- A slow older download can no longer replace a newer saved copy of a page or file in the offline cache.
- On a slow connection, a tool page and its files now finish loading after about 4 seconds instead of about 8.
- Upgrading removes an empty leftover CAD fitting component cache, and keeps it when the component is stored.

## 0.6.3 — 2026-12-29

### Fixed

- The homepage navigation on desktop now lines up with the page content.
- The three tool pages now save themselves for offline use even when a visitor opens a tool first.
- Tool pages and files use the saved copy when the network takes more than 4 seconds to respond.
- The 3D PDF Extractor now creates its CAD fitting component cache only when it stores that component.

## 0.6.2 — 2026-12-29

### Fixed

- Tool pages, scripts, styles and manifests now load the latest copy on the first visit after an update, and remain available offline.
- Tool and guide assets are cached once regardless of query string, preventing duplicate offline cache entries.
- Clarified the origin of the Image to DXF tracing worker and the PDF to CGM text glyphs, both original Warp Works Lab work.
- Removed the README reference to a release script that is not published.

### Added

- Added canonical links to the three tool pages.

## 0.6.1 — 2026-12-29

### Fixed

- Code blocks in the ESP32 build guide are readable again in light mode.

### Changed

- Documented all browser storage used by the 3D PDF Extractor in the tool and its documentation.
- Tool files and guide assets now refresh in the background while remaining available offline.
- Moved inline styles out of markup and removed the inline-style and blob-worker permissions from the 3D PDF Extractor and PDF to CGM content security policies.
- Removed hidden firmware repository links from the ESP32 guide until the repository is public; the guide now contains only the visible text.
- Updated the README and removed local file paths from published files.
- Added license and origin notes for the Image to DXF bundler and tracing worker and for the PDF to CGM text glyphs.
- Corrected the WebAssembly file's permissions.
- Linked the ESP32 firmware repository from the build guide.
- Made the custom engineering tool pages searchable.

## 0.6.0 — 2026-12-29

### Added

- Added the 3D printing, Engineering & Design, and Shop pages, with shared navigation and a phone menu.
- Added the ESP32-S3 RGB bridge build guide at /engineering/esp32-rgb-bridge/.
- Added three browser tools in a shared light theme: 3D PDF Extractor, Image to DXF, and PDF to CGM, with their third-party license notices.
- Added tool license terms and disclaimers, and offline caching for the site pages, guide, and tools.

### Changed

- Replaced the single-page coming-soon layout with the multi-page site.

## 0.5.0 — 2026-12-29

### Added

- Added a branded 404 page and the GitHub Pages CNAME and .nojekyll files.
- Added local pickup information to the products and service sections, and a contact link for community pricing for schools, nonprofits, and community events.
- Added the hello@warpworkslab.com contact link below the subline and in the service section.
- Added sections below the hero for upcoming 3D-printed products and 3D printing services, plus a removable Lab gear section for the tee and mug.

### Changed

- Updated the subline to "Design, engineering, and fabrication." and updated descriptions to mention upcoming products and 3D printing services.

## 0.4.2-draft — 2026-12-29

### Changed

- Updated the subline and page descriptions to focus on design, engineering, and made things.

## 0.4.1-draft — 2026-12-29

### Changed

- Increased the gray orbit track width from 1 px to 1.5 px, keeping it at 40% white.

## 0.4.0-draft — 2026-12-29

### Changed

- Replaced mobile artwork-band borders with a single content-width separator beneath the header.
- Reduced the mobile gap between the artwork and headline by 20%.

## 0.3.0-draft — 2026-12-29

### Changed

- Softened scanlines, made their dashes uniform, and added fades toward the patch and panel edges.
- Feathered mobile artwork edges, resized the mobile ring, and enforced the 192 px minimum patch size.
- Increased subline size and contrast.
- Grouped desktop wordmark and message and gave the artwork panel 55% of the desktop width.

## 0.2.0-draft — 2026-12-29

### Changed

- Updated the tagline text to BUILD · CREATE · MAKE. Updated the circular patch and social preview artwork.
- Added placeholder headline and subline copy and removed the store-only line and eyebrow.
- Reduced the headline, set it in Chakra Petch Bold, and centered the message group on desktop.
- Enlarged the brand marks and simplified the artwork panel.
- Replaced wavy artwork with drifting horizontal scanlines and a one-time patch reveal, with a reduced-motion fallback.
- Capped mobile artwork height and moved the version label into nonvisible metadata.

## 0.1.0-draft — 2026-12-29

### Added

- Single-page Coming soon website featuring the Warp Works Lab scanline wordmark and the circular patch with BUILD · CREATE · MAKE.
- Light and dark themes, decorative warp animation, and a static reduced-motion fallback.
- Self-hosted fonts, favicons and app icons, social preview metadata, web manifest, and versioned offline cache.
- Browser tests, local preview server, and secret-scanning configuration.
