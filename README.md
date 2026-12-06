# ChromaBridge

**Bridging the colour gap.**

A privacy-first, open-source colour accessibility toolkit for the web. Version 0.2.0 is an early functional preview, not a clinically validated tool.

## Features
- Vision Studio: protanopia, deuteranopia, tritanopia and grayscale approximation; adjustable blend, live swatches.
- Image Studio: local image preview, pixel identification, manual brightness/contrast/saturation, experimental channel redistribution, red-dominant stripe overlays, split comparison, sampled dominant colours, region analysis, heuristic confusion pairs and processed PNG export (longest side limited to 1200 px).
- Contrast Studio: WCAG text contrast ratios and AA/AAA thresholds for opaque colours.
- Palette Studio: Okabe–Ito-inspired palette with CSS and JSON export.
- Camera Assistant: on-demand centre-pixel sampling and approximate colour names, on HTTPS or localhost.
- Offline app shell after successful service worker installation; no backend, accounts, analytics or external runtime libraries.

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

## Roadmap

Personalised profiles; accessible chart and document tools; video processing; educational screening; browser extension and developer SDK. Browser, device and user validation are pending.

## License

GPL-3.0-only. See LICENSE.
