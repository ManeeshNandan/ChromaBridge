# Release qualification — 1.0.0

This document tracks the final v1.0.0 source and its historical candidates. Stable publication is gated by the release workflow; this is not a medical release. Unit and browser results must be checked for the exact candidate commit in GitHub Actions; no passing status is asserted by this document.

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

## RC4 additions
- Explicit FFmpeg/ffprobe installation; RC3 stopped before executing browser tests because ffmpeg was absent.
- Inspect downloaded recording stream metadata (video dimensions and no audio) with ffprobe; no full quality assessment implied.
- Browser checks for form label association and tool navigation targets.
- Package verification compares every archived file with the exact Git blob from HEAD, rejects duplicate/unexpected/missing entries, and records SOURCE_COMMIT.txt alongside SHA256SUMS.
- Local media qualification requires FFmpeg and ffprobe in PATH; local archive verification requires Python 3 and Git.

## RC5 additions
- Explicit vision-strength label; responsive form and grid sizing at 320px, with overflow diagnostics in browser tests.
- Video can start playback before a drawable frame is available; transparent/empty frames cannot be silently analysed or exported. Retry frame acquisition and report unavailable frames.
- Media regression exercises playback before frame analysis and verifies a full second of recording before stopping; retains ffprobe validation.
- RC4 extension installation/popup test passed. RC5 still requires exact-commit browser and packaging results.

## RC6 additions
- RC5 passed all three CI jobs: 75 Node tests, 33 browser passes, 12 configured skips, 57 source and 8 extension files verified against Git. See [RC5 evidence](https://github.com/ManeeshNandan/ChromaBridge/actions/runs/47681917629).
- Reject worker installation if root/index HTML differs, release marker mismatches or JS/CSS MIME types are incorrect. Failed updates retain the active worker; checks do not prove every fetched module belongs to one commit.
- Chromium simulated old/bad/new shell upgrade tests cover rejected mixed releases, waiting state, saved profiles and offline restart. The old fixture derives from the current code, not an archived RC5 deployment.
- Run `npm run verify:deployment -- https://maneeshnandan.github.io/ChromaBridge/` from an exact checkout to compare every served shell asset including the service worker to local bytes. A nonzero exit indicates missing or differing assets; no deployment is performed. Live deployment remains unverified.

## RC7 additions
- RC6 passed all three CI jobs: 79 Node tests, 34 browser passes, 14 scoped skips. [Evidence](https://github.com/ManeeshNandan/ChromaBridge/actions/runs/47682257852).
- Every cached shell response is checked against an embedded SHA-256 digest before installation succeeds. This detects mixed releases or corrupted responses, not a malicious origin that replaces the worker and digests together.
- `npm run integrity:generate` regenerates the table from exact local bytes; `npm run integrity:check` and a Node test verify it. Bump the version whenever changing published shell bytes.
- Simulated upgrade rejects a same-MIME modified stylesheet while retaining the active cache and local profiles. Live deployment byte verification and physical-device acceptance remain outstanding.

## RC8 additions
- Stage and verify all fetched responses before opening a cache; reject redirects, invalid MIME, oversized assets and digest mismatches. Reject reuse of an existing version cache; bump version for any changed shell. A browser interruption during writes may leave an incomplete orphan cache; recovery may require clearing that cache, not saved profiles.
- Cache writes roll back on handled failures; cache misses no longer create empty caches. Unit fault injection tests exercise valid, modified, write-failure and existing-version cases.
- Avoid navigating during a deliberately invalid update fixture (navigation can schedule another install); verify old worker content by fetch and retain cache-absence assertions.
- Keyboard slider and reduced-motion regressions across browser engines. These checks are not a comprehensive accessibility audit.

## RC9 additions
- RC8 passed all three CI jobs: 85 Node tests, 40 browser passes, 14 scoped skips. [Evidence](https://github.com/ManeeshNandan/ChromaBridge/actions/runs/47682936427).
- CI creates a minimal web archive from tracked app shell files, worker, license and .nojekyll. It verifies every archive entry against HEAD and includes its checksum with source and extension packages.
- Read-only Verify published GitHub Pages workflow can be manually dispatched after Pages deployment; it compares bytes to the selected commit and uploads evidence. It does not enable or modify Pages settings.
- [Manual acceptance checklist](ACCEPTANCE.md) records exact device, browser, commit and security/usability results. No physical or live deployment pass is asserted.

## RC10 additions
- RC9 passed all jobs: 85 Node, 40 browser passes, 14 scoped skips; 66 source, 24 web and 8 extension archive files verified. [Evidence](https://github.com/ManeeshNandan/ChromaBridge/actions/runs/47683263473).
- Manual **Deploy qualified GitHub Pages** workflow requires the latest successful exact-commit push run of ci.yml, current main head at preparation, and integrity-verified web package. It uses scoped permissions, a serialized deployment group and the github-pages environment. It does not modify Pages settings. The main branch may advance after preparation; the selected immutable commit remains the deployment target.
- Set Settings → Pages → Source to GitHub Actions before manual dispatch. After deployment, the verifier compares every served asset and records JSON evidence; failure remains visible and does not imply rollback.
- Physical-device and assistive-technology acceptance remains mandatory for the stable tag. No actual Pages publication is claimed.

## Final v1.0.0 source
- RC10 passed all quality and deployment jobs, including live published byte verification: [quality](https://github.com/ManeeshNandan/ChromaBridge/actions/runs/47683589693), [deployment](https://github.com/ManeeshNandan/ChromaBridge/actions/runs/47684214154). This evidence applies to RC10, not the new final commit.
- Final version identifiers and offline hashes are synchronized. No new application features.
- After final Quality checks passes, run Deploy qualified GitHub Pages on main. Complete and document all manual acceptance gates on the final commit. Then run **Publish stable v1.0.0** with the maintainer's evidence issue number and truthful acceptance confirmation. The workflow verifies exact CI and current live bytes, rebuilds packages, and refuses an existing tag. It creates the GitHub release only after those checks pass.
- The issue attestation is supplied by a maintainer; the workflow does not independently verify physical tests or the accuracy of the attestation.

## Outstanding release gates
- Real iOS Safari and Android Chrome; physical cameras, permission cancellation and installed voices.
- Video codecs, recording limits and exported media inspection; extension installation and runtime in Chrome/Edge.
- Manual screen-reader, keyboard, contrast and zoom review; user testing with colour vision deficiencies; security review.
- Validate updates from prior installed workers and live Pages deployment.
- Document explicit scope: restricted SVG only, no direct PDF; bounded silent video clips; no medical diagnosis, full WCAG audit, or live system-wide filter.
- Stable tag only after exact-commit automated gates and manual acceptance criteria pass, with evidence. No store or npm publication is implied.

The first migration from an older network-first worker may require closing all tabs or clearing site cache and reopening online. Prior unscoped caches are left intact rather than deleting another application's cache. Clearing site data may also clear saved profiles and game history; export those first.
