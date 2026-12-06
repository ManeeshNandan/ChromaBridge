# ChromaBridge Chromium extension (developer preview)

Load the extension folder unpacked in Chrome (chrome://extensions) or Edge (edge://extensions): enable Developer mode, then Load unpacked. No store release has been made.

Invoke it on an HTTP(S) webpage, then select Sample visible text contrast or Capture visible tab for simulation. Only activeTab and scripting permissions are requested; no host-wide permissions, background collection or upload. Screenshot stays in popup memory and can be cleared. Use on pages you are authorized to inspect. Contrast samples are limited to visible direct-text elements and explicit opaque backgrounds; complex styles and unknown backgrounds are skipped. No cross-frame inspection, pseudo-element checks, overlap detection, actual page recolouring or WCAG certification. Screenshot simulation is downscaled and experimental. Chrome/Edge runtime qualification remains pending.
