# ChromaBridge

**Bridging the colour gap.**

A privacy-first, open-source colour accessibility toolkit for the web. Version 1.0.0-rc.10 is a release candidate, not a stable or clinically validated tool. See [release qualification](docs/RELEASE.md).

## Features
- Vision Studio: protanopia, deuteranopia, tritanopia and grayscale approximation; adjustable blend, live swatches.
- Image Studio: local image preview, pixel identification, manual brightness/contrast/saturation, experimental channel redistribution, red-dominant stripe overlays, split comparison, sampled dominant colours, region analysis, heuristic confusion pairs and processed PNG export (longest side limited to 1200 px).
- Contrast Studio: WCAG text contrast ratios and AA/AAA thresholds for opaque colours.
- Palette Studio: Okabe–Ito-inspired palette with CSS and JSON export.
- Camera Assistant: live region sampling, tap or keyboard controls, dominant colours, frozen-frame inspection with camera release, preview filters and snapshot PNG; optional on-device voice announcements and text labels in English, Malayalam, Tamil and Hindi. Requires HTTPS or localhost.
- Personal profiles: five built-in filter presets, up to 20 named local profiles, explicit apply/update/delete, optional startup restore and validated JSON import/export.
- Colour differentiation practice: 12 optional odd-tile rounds with skip and session-only scores; no diagnosis, screening or inferred severity.
- Chart Studio: local CSV/JSON import (1–12 unique categories), bar/line/pie/donut charts, three palettes, simulation, patterns, value labels, semantic data table, approximate colour-pair audit and palette suggestion, SVG and 2× PNG export.
- Document Studio: restricted static SVG import, solid-paint inventory, assumed-background text contrast, heuristic confusion checks, simulation and experimental recolouring, original/processed preview, SVG/PNG and JSON report export.
- Video Studio: local video playback and seeking, live simulation, experimental enhancement, manual controls and pattern overlays, original-frame colour inventory, PNG snapshots and optional silent processed clip recording.
- Gaming Lab: colour matching, odd colour, hue ordering and non-colour symbol matching; three difficulty levels, optional timed rounds with pause, skip, participation achievements, bounded local history and JSON export, educational accessibility lessons.
- Developer Studio: explicit design-token JSON and flat CSS audits, reusable source SDK, Node CLI, CI checks, JSON reports and an unpacked Chromium extension with visible-text sampling and local screenshot simulation. See [developer documentation](docs/SDK.md).
- Versioned offline app shell after successful service worker installation; no backend, accounts, analytics or external runtime libraries.

## Release status

RC1 passed 70 Node tests and 13 browser tests (two configured offline skips). RC2 adds byte-exact pixel-processing optimisations, offline query navigation and synthetic camera and extension-scanner regression tests. RC2 qualification must be checked on its own commit. No physical-device qualification or stable tag is claimed.

RC2 Node checks passed; browser checks had three scanner-fixture failures (19 passed, 8 skipped). RC3 isolates the scanner fixture, tests complex-background exclusion, adds Chromium video/extension smoke coverage and CI-gated archives. Check the exact RC3 workflow before relying on these gates.

RC3 passed its Node gate but stopped before browser tests because FFmpeg was missing on the runner. RC4 explicitly installs and probes FFmpeg, checks exported video stream metadata, checks form labels/navigation targets, and verifies package bytes against the exact Git tree. Qualification of this candidate remains subject to its own CI results.

RC4 successfully generated its video fixture and passed the unpacked Chromium extension smoke test, but seven browser checks failed (26 passed, 12 skipped). RC5 addresses missing slider label association, narrow-screen reflow and drawable video-frame readiness. Check RC5's exact commit for qualification.

RC5 completed all automated gates: 75 Node tests, 33 browser tests passed, 12 scoped skips, and exact archive verification (57 source and 8 extension files). [RC5 evidence](https://github.com/ManeeshNandan/ChromaBridge/actions/runs/47681917629). RC6 adds release-marker and asset-type checks on service worker installation, a simulated upgrade regression and a deployment byte verifier. Check RC6's own CI results; live deployment and manual acceptance are not yet verified.

RC6 passed all three automated jobs (79 Node tests, 34 browser passes and 14 configured skips). [RC6 evidence](https://github.com/ManeeshNandan/ChromaBridge/actions/runs/47682257852). RC7 adds embedded SHA-256 digests for every offline shell asset and a same-MIME tampered stylesheet regression. Run `npm run integrity:generate` after changing shell assets and bump the release version. No live deployment or physical-device qualification is claimed.

RC7 passed 80 Node tests and verified 22 shell hashes, but one browser upgrade test failed at the rejected-cache assertion (33 passed, 14 scoped skips). RC8 validates all candidate responses before opening a cache, prevents same-version overwrite and adds worker fault-injection and keyboard/reduced-motion tests. Exact RC8 qualification is pending.

RC8 passed all automated gates (85 Node tests, 40 browser passes, 14 configured skips). [RC8 evidence](https://github.com/ManeeshNandan/ChromaBridge/actions/runs/47682936427). RC9 adds a minimal verified web-only distribution, a read-only Pages verification workflow and a [manual acceptance checklist](docs/ACCEPTANCE.md). Live deployment has not been verified.

RC9 passed all automated gates: 85 Node tests, 40 browser passes, 14 scoped skips, and exact archive validation (66 source, 24 web, 8 extension files). [RC9 evidence](https://github.com/ManeeshNandan/ChromaBridge/actions/runs/47683263473). RC10 adds a manually dispatched, CI-gated Pages deployment workflow. To use it, set Settings → Pages → Source to GitHub Actions, then run **Deploy qualified GitHub Pages** on main after Quality checks completes. The workflow refuses an unqualified commit and verifies the served bytes after deployment. Pages settings and live deployment have not been changed or verified by this release.

## Run locally

    python3 -m http.server 8080

Open http://localhost:8080. For tests (Node 22 or compatible modern Node):

    npm run check
    npm test

## Deploy

In the repository's Settings → Pages, choose Deploy from a branch, select main and /(root), then save. Relative paths support GitHub project Pages. No build step is needed.

## Colour science and limitations

The full dichromacy matrices use linear sRGB and the numerical model of Machado, Oliveira and Fernandes, *A Physiologically-based Model for Simulation of Color Vision Deficiency*, IEEE TVCG 2009, DOI: 10.1109/TVCG.2009.113. Intermediate slider values blend the original and simulated colours in linear RGB and are **not calibrated clinical severity levels**. Grayscale approximates loss of hue, not all visual symptoms. Display calibration, lighting and device cameras affect results. The palette is a starting point; it is not universally accessible. Colour naming uses nearest RGB match among a small set of names. Contrast follows WCAG relative luminance and contrast calculations, but is not a complete accessibility audit. This application is not a diagnostic tool or suitable for safety-critical colour identification.

## Image analysis limitations

Enhancement is an experimental channel-redistribution heuristic, not a clinically validated correction. Red stripes mark source pixels meeting a simple channel threshold. Dominant colours use quantised RGB bins and bounded sampling, not object recognition. Confusion flags use RGB distance before and after simulation and are not perceptual thresholds or accessibility certification. Region analysis uses a square around the selected pixel, clipped to the preview. Export uses the downscaled preview, not full resolution.

## Profile privacy and practice limitations

Profiles contain filter settings and user-chosen names, stored in browser localStorage on the same origin. Export only if you want a portable copy; importing replaces the library after confirmation. Practice results are session-only, not used to select or infer a vision profile. Colours are uncalibrated examples and scores have no clinical significance.

## Camera and speech limitations

Camera processing is capped at a 320-pixel longest edge and about five updates per second. Region samples are averaged from the original frame. Freeze, stop, page hiding and navigation release camera tracks (page hiding also clears frozen data). Speech is optional and restricted to browser-reported local voices. No camera frames or speech requests are sent to a ChromaBridge server. Enhancement is experimental. Physical camera and voice compatibility have not yet been qualified.

## Chart limitations

Single-series data only; CSV header is `label,value`, JSON is an array of `{label,value}` objects. Imports are limited to 64 KB and 12 categories. Values are finite numbers bounded by ±1e12. Line charts connect input order; circular charts require non-negative values and a positive total. Chart palette scoring uses minimum Euclidean RGB separation in the chosen simulation, not a validated perceptual metric. Colours may repeat beyond eight categories; patterns, numbered labels and the accompanying full data table remain important. SVG exports include chart descriptions; the HTML data table is not part of the PNG. Long labels may be truncated visually, with full labels in the table and SVG description. No guarantee of WCAG compliance.

## Document limitations and safety

This release accepts a restricted static SVG subset only: basic shapes, groups, text, solid paints and numeric geometry. Imports are limited to 256 KB, 1,500 elements and depth 24. Active content, external references, CSS, gradients, transforms, unsupported namespaces/attributes, DTDs and processing instructions are rejected; output is rebuilt from validated elements and escaped text and displayed as an image rather than injected as markup. This is not a general SVG sanitizer. Document previews and PNGs have a maximum 1,200-pixel longest edge. Paint counts are element uses, not area; contrast assumes the explicitly selected background, not rendered overlap. The normal-text 4.5:1 threshold is a guide only. Direct PDF import, PDF accessibility structure and PDF export are not implemented; use locally rasterized page screenshots in Image Studio. No clinical or accessibility certification is claimed.

## Video limitations

Inputs up to 100 MiB, 10 minutes and bounded decoded dimensions; browser-supported codecs only. The original preview is muted. Processed preview is downscaled to a maximum 480-pixel longest edge at approximately 10 fps, subject to device performance. Recording requires canvas captureStream and MediaRecorder with a supported WebM or MP4 encoder; it captures the processed preview in real time, without audio, and stops at 60 seconds or the source end. A 32 MiB output buffer limit discards oversized recordings. Hiding or clearing the page cancels recording; no full-resolution transcoding, audio preservation, subtitle processing or guaranteed codec compatibility. Enhancement is experimental and not guaranteed to improve accessibility.

## Gaming lab limitations

Games are educational entertainment, not screening, treatment or diagnostic tools. Colour games rely on visual discrimination, while symbol matching includes explicit symbol names. Hue ordering uses two anchors and avoids wraparound. Timed mode is optional and can be paused; hiding the page pauses timed play. Only completed eight-round sessions are saved, up to 100 records in browser storage, with clear and export controls. Achievements reward participation; scores have no clinical interpretation and do not modify profiles. Browser interaction and assistive-technology validation are pending.

## Developer toolkit limitations

Static audits check explicitly declared opaque colour pairs only; CSS cascade, nested rules, complex paint, layout and semantics are not resolved. Skipped coverage is reported and the CLI returns nonzero for failed or incomplete audits. The Chrome/Edge Manifest V3 extension uses activeTab and scripting permissions only, runs on explicit user actions, samples bounded visible direct-text elements with simple opaque backgrounds and simulates a downscaled screenshot in its popup. No full-page live filter, store publication or browser runtime qualification. SDK is source-based, not published to npm. See [developer documentation](docs/SDK.md).

## Roadmap

Direct PDF support and expanded video capabilities remain future work. Stable release requires the gates in [release qualification](docs/RELEASE.md), including browser, device, extension, security and user validation.

## License

GPL-3.0-only. See LICENSE.
