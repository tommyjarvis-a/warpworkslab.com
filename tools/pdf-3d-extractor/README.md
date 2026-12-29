# 3D PDF Extractor

By Steven Moran · Warp Works Lab.

A browser tool that extracts embedded U3D or PRC models from 3D PDF files. It also opens raw U3D and PRC files.

Exports: STEP, STL, OBJ, IGES (wireframe), Parasolid XT (faceted), and the raw embedded stream. Files are processed in the browser.

## Privacy and browser storage

Files and PDF passwords are processed in your browser. Nothing is uploaded, and your files and passwords are not saved.

Local storage keeps:

| Key | Contents |
|---|---|
| pdf3d-extractor.exportFlow | Export format, STEP body type and fallback, and STL encoding |
| pdf3d-extractor.viewPrefs | Viewer background, floor grid, and projection |
| pdf3d.orbitMode | Free or turntable orbit mode |
| pdf3d.cadKernel | Fallback flag recording that the CAD fitting component loaded |

Cache Storage keeps the CAD fitting component in pdf3d-cad-kernel-occjs-2.0.0-beta.b5ff984. The site's separate offline cache stores website and tool files. Clearing this site's data in the browser removes these entries. The tool also removes pdf3d-extractor.uiMode, an obsolete setting from older versions.

Desktop is recommended; phone touch controls are not supported yet.

Serve this folder as static files over HTTPS or localhost. Free for personal use. Commercial use requires a license. Contact hello@warpworkslab.com for licensing.

See [THIRD_PARTY.md](THIRD_PARTY.md) for third-party licenses.

Copyright © 2026 Steven Moran · Warp Works Lab. Third-party components retain their own licenses.
