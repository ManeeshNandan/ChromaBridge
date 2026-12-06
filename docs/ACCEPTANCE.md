# Manual release acceptance

Record exact commit, candidate version, device/OS/browser versions, date, tester, result and evidence reference. Do not submit personal images or camera frames as evidence. A missing result is not a pass.

| Gate | Procedure | Expected result |
| --- | --- | --- |
| iOS Safari | Open HTTPS app, choose a local image, simulate, export, reload offline | Correct preview and readable controls; no file upload; usable export and offline startup |
| Android Chrome | Install PWA, close/reopen, update with existing profile | New release loads and profile remains intact |
| Camera hardware | Grant, deny, cancel, freeze, switch and stop; background the page | Clear permission messaging and no retained active tracks after stop |
| Speech | Select available local voices in supported languages | Correct optional speech or clear fallback; no claim every voice exists |
| Video | Try supported and unsupported codecs, record, stop and inspect output | Preview is bounded; supported recordings decode; unsupported inputs fail clearly |
| Browser extension | Install unpacked in Chrome and Edge; grant active-tab access on a benign page | Correct sampling and screenshot preview; restricted tabs fail clearly; no uploads |
| Assistive technology | Keyboard-only, VoiceOver/TalkBack or desktop screen reader, 200% zoom, reduced motion | Labels, focus order, results and navigation understandable |
| User acceptance | Consenting users with colour vision differences try representative tasks | Record usability problems and resolve blockers; no medical efficacy claims |
| Security review | Review permissions, local data paths, SVG restrictions, cache and export boundaries | Record findings and resolve release-blocking defects |
| Live deployment | Run Verify published GitHub Pages on the exact candidate checkout | Every served shell asset matches; evidence artifact retained |

Automated browser coverage is not equivalent to device or assistive-technology testing. No stable tag until required evidence is recorded. Scope remains the documented restricted SVG, bounded silent video, local utilities and experimental simulations.

### Publishing procedure

Enable GitHub Actions as the Pages source, wait for Quality checks to pass on the chosen main commit, and dispatch Deploy qualified GitHub Pages. Record the deployment workflow run and published-byte-verification artifact. The environment may require approval. Do not treat a deployment job alone as evidence of byte verification. The workflow does not automatically roll back a published deployment if the subsequent verification fails.

### Final publication

Create a repository issue recording the full final commit SHA, candidate version, each gate's result and evidence references, and tester/device details as appropriate (no private data). Only after all manual gates pass, include the exact line `Manual acceptance: PASS`. Run **Publish stable v1.0.0** on main, check the acceptance confirmation, and enter the issue number. The workflow checks the issue's maintainer association and commit, re-verifies live assets, rebuilds archives, and publishes the release. Do not attest to unperformed tests.
