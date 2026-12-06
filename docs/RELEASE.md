# Release qualification — 1.0.0-rc.3

This is a release candidate, not a stable or medical release. Unit and browser results must be checked for the exact candidate commit in GitHub Actions; no passing status is asserted by this document.

## Automated gates
- Syntax, Node unit tests and CLI example audits.
- Playwright 1.65.2 (test-only, pinned top-level version) on Chromium, Firefox and WebKit using a 390×844 viewport and a GitHub Pages-style subpath.
- App startup, image loading/analysis/download, profile restore, symbol game, chart generation, restricted SVG rejection and token audits.
- Chromium offline reload. Worker caches versioned assets, waits for existing tabs to close, and does not mix network assets with the installed shell.
- Static checks for version consistency, cached module dependencies, unique HTML IDs and CSP.

Run browser checks locally: `npm install --no-save --package-lock=false --ignore-scripts @playwright/test@1.65.2`, `npx playwright install chromium firefox webkit`, `npm run test:browser`. Test dependencies are not needed by the app itself.

## RC2 additions
- Exact byte transfer lookup and neutral processing copy-path equivalence checks.
- Offline query-string navigation; existing worker registration can be reused offline.
- Synthetic Chromium camera freeze/stop and late permission cancellation tests, denied permission tests across engines, and extension scanner DOM tests. These do not qualify physical cameras or actual extension installation.

## RC3 additions
- Corrected scanner test fixture; explicit gradient exclusion regression.
- Chromium synthetic VP8 video playback, PNG snapshot, silent recording and clear smoke test.
- Actual unpacked Chromium extension installation and popup startup/restricted-tab handling smoke test. Active-tab permission grant and capture on a real user webpage still require manual acceptance.
- Keyboard skip link and narrow layout check.
- Source and extension archives with SHA-256 checksums only after both CI gates pass.
- For local browser media tests generate test-fixtures/clip.webm with: `mkdir -p test-fixtures; ffmpeg -f lavfi -i testsrc2=size=160x120:rate=10 -t 8 -c:v libvpx -pix_fmt yuv420p -an test-fixtures/clip.webm`.

## Outstanding release gates
- Real iOS Safari and Android Chrome; physical cameras, permission cancellation and installed voices.
- Video codecs, recording limits and exported media inspection; extension installation and runtime in Chrome/Edge.
- Manual screen-reader, keyboard, contrast and zoom review; user testing with colour vision deficiencies; security review.
- Validate updates from prior installed workers and live Pages deployment.
- Document explicit scope: restricted SVG only, no direct PDF; bounded silent video clips; no medical diagnosis, full WCAG audit, or live system-wide filter.
- Stable tag only after exact-commit automated gates and manual acceptance criteria pass, with evidence. No store or npm publication is implied.

The first migration from an older network-first worker may require closing all tabs or clearing site cache and reopening online. Prior unscoped caches are left intact rather than deleting another application's cache. Clearing site data may also clear saved profiles and game history; export those first.
