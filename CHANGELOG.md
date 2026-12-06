# Changelog

## 1.0.0
- Feature-frozen final source for the first stable publication.
- Synchronize version metadata and app-shell hashes; retain all existing qualification tests.
- Add guarded release publication, release notes and evidence requirements. Publication status is determined by GitHub Releases, not this source entry.

## 1.0.0-rc.10
- Add exact-commit CI-gated manual Pages deployment from the verified web archive.
- Reject non-main, unqualified and stale qualification results; add four qualification tests.
- Capture qualification, package checksum and post-deployment byte evidence.
- Record passing RC9 evidence and clarify remaining manual acceptance gates.

## 1.0.0-rc.9
- Add exact-commit minimal web distribution and archive verification.
- Add read-only manual GitHub Pages byte verification workflow and evidence artifact.
- Add physical device, assistive technology, security and usability acceptance checklist.
- Record passing RC8 qualification evidence.

## 1.0.0-rc.8
- Stage and verify all shell responses before opening a candidate cache; reject redirects and same-version cache reuse.
- Roll back cache-write failures and avoid creating empty caches on misses.
- Fix update-test navigation race; retain rejected-cache assertions and add worker fault-injection tests.
- Add keyboard slider and reduced-motion browser checks.

## 1.0.0-rc.7
- Verify SHA-256 digests of all offline shell responses before activation.
- Add reproducible digest generation and exact-source CI checks.
- Extend simulated upgrade qualification with same-MIME tampered asset rejection.
- Record passing RC6 qualification evidence.

## 1.0.0-rc.6
- Require release-marked matching HTML and correct JS/CSS MIME types before worker activation.
- Add simulated worker upgrade and rejected-release regression with profile preservation.
- Add read-only exact-byte live deployment verifier and unit tests; record passing RC5 evidence.

## 1.0.0-rc.5
- Fix vision-strength accessible label association and narrow viewport reflow.
- Gate video frame operations on drawable pixels, allow playback before frame readiness and report unavailable frames.
- Strengthen media playback and layout diagnostics without removing failed assertions.

## 1.0.0-rc.4
- Install FFmpeg explicitly in CI and inspect fixture/export metadata.
- Verify source and extension archives against exact Git tree bytes and record source commit.
- Add form label/navigation and extension version checks.
- Document RC3 infrastructure failure and retain all release gates.

## 1.0.0-rc.3
- Correct scanner test fixtures; verify complex background exclusion.
- Guard stale recorder events and release tracks on inactive recorder failures.
- Chromium local video and unpacked extension smoke tests; keyboard skip-link and narrow viewport checks.
- CI-gated source and extension archives with SHA-256 checksums.

## 1.0.0-rc.2
- Byte-exact linear RGB lookup and neutral pixel-processing fast path.
- Offline query navigation and existing registration reuse.
- Synthetic camera lifecycle and permission regressions; extension scanner DOM coverage.
- Additional equivalence tests and updated release checklist.

## 1.0.0-rc.1
- Versioned, scope-isolated offline shell and update status; avoid mixed cached/network module versions.
- Restrictive application content security policy and paused-game guards; accessible symbol target.
- Cross-browser Playwright smoke and workflow tests, Chromium offline test, release consistency checks.
- Release qualification checklist and security policy. Stable acceptance remains pending.

## 0.9.0
- Reusable source SDK, explicit token and flat CSS contrast audits, local Developer Studio and JSON reports.
- Node CLI with strict failure and incomplete-coverage exit codes; examples and CI gates.
- Unpacked Chromium extension with user-triggered visible-text contrast sampling and local screenshot simulation.
- Developer documentation, nine additional automated tests and updated offline assets.

## 0.8.0
- Four educational games: colour match, odd colour, hue arrangement and symbol match.
- Three difficulty levels, optional timed rounds with pause, skip and session summaries.
- Bounded local progress history, participation achievements, JSON export and deletion.
- Accessibility lessons, eight new engine tests and updated offline assets.

## 0.7.0
- Local Video Studio with playback, seeking and original/processed previews.
- Live simulation, experimental enhancement, manual adjustments and pattern overlay.
- Frame colour inventory and PNG snapshot export.
- Optional browser-supported silent clip recording with duration and memory limits.
- Six video engine tests and updated offline assets.

## 0.6.0
- Restricted static SVG document import, validation and safe reconstruction.
- Paint inventory, assumed-background text contrast and heuristic confusion audit.
- Side-by-side simulation and experimental enhancement; SVG, PNG and JSON report exports.
- Eight document engine tests; updated offline assets and documented PDF limitations.

## 0.5.0
- Accessible single-series chart studio: CSV/JSON import, bar, line, pie and donut charts.
- Three palettes, optional patterns, colour vision simulation and heuristic palette suggestions.
- Numbered labels, values, semantic data table and colour-pair warnings.
- Standalone escaped SVG and 2× PNG export; nine new engine tests.
- Updated offline assets and documentation.

## 0.4.0
- Live camera region sampling, rear/front preference and dominant-colour analysis.
- Freeze-frame inspection releases tracks; stop and page hiding clear frame data.
- Live vision simulation, experimental enhancement and optional red-dominant pattern; PNG snapshot export.
- Optional on-device English, Malayalam, Tamil and Hindi speech with throttling and text fallback.
- Six camera engine tests and updated offline assets.

## 0.3.0
- Five filter presets and named personal profiles with local persistence.
- Explicit apply, update and delete; optional automatic startup restore.
- Validated JSON profile import/export and settings-based accessibility tips.
- Twelve-round educational colour differentiation practice with skip and session-only summaries.
- Eight profile engine tests and refreshed offline app shell.

## 0.2.0
- Image processing controls and experimental enhancement.
- Optional red-dominant diagonal pattern overlay.
- Interactive split preview and processed PNG export.
- Dominant colour extraction and region analysis with estimated colour shares.
- Heuristic confusion pair detection, new unit tests and updated offline assets.

## 0.1.0
- Initial vision, image, contrast, palette and camera studios.
