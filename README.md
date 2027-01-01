# ReceiptSync — Cinematic Scanner V4

Frontend handoff for the approved ReceiptSync marketing homepage hero and anonymous receipt scanner. This is a standalone, responsive prototype, **not deployed** to receiptsync.net and not connected to OCR, authentication, billing, or Google Sheets.

## Quick start

1. Clone or download this repository.
2. Open `index.html` in a browser. No build, framework, or required installation. For the most reliable clipboard and storage behaviour, serve the folder through your existing local development server (for example `npx serve .` or `python -m http.server 8000`).
3. Try a sample, pick a JPG/PNG/WebP image, or drag one into the box. The prototype shows the real selected image locally, animates for 5 seconds, and renders dummy details.
4. Use the demo footer controls to simulate the three scans and reset. A sample does not count toward the three scans. Attempting a fourth real/test scan opens the signup gate. These footer controls are for testing only.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Editable markup, hero, scanner, results workspace, signup gate |
| `styles.css` | Exact V4 CSS, responsive breakpoints, scan animation and CSS/SVG fallbacks |
| `scanner.js` | Drag/drop, picker, animation lifecycle, fixture extraction, quota, editable output, signup gate |
| `assets/hero-receipt-scan.png` | Exact original hero image used in the approved preview, lossless 1672 × 941 PNG |
| `assets/receipt-scan.lottie.json` | Original scan motion animation |
| `assets/receipt-complete.lottie.json` | Original success animation |
| `assets/animation-data.js` | The same animation JSON as JavaScript, so the preview works without fetch or a server |
| `reference/ReceiptSync-Cinematic-Scanner-v4.html` | Unmodified single-file V4 approved reference with embedded hero asset and animation data |
| `tests/scanner.test.cjs` | Node-based DOM/timing simulation and asset parity checks: `node tests/scanner.test.cjs` |
| `INTEGRATION.md` | Production wiring guide, design requirements, and acceptance checklist |

## Dependencies and assets

- Plain HTML/CSS/JavaScript; SVG icons and animations are already included. No React, Tailwind, bundler or proprietary UI library needed.
- Optional Lottie player: `lottie-web` version **5.12.2**, loaded asynchronously from `https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js` in the reference. CSS/SVG fallback runs if the player is unavailable. For production, install/pin `lottie-web@5.12.2` in the existing project and self-host/bundle the runtime under its license. The animation data is original and editable; it is not a downloaded LottieFiles template.
- Type stack: Inter, Segoe UI, Arial, sans-serif; uses installed fonts only. Use the live website's Inter font if already present and verify visual parity.
- The photo is the exact generated asset from the approved V4 preview, not a screenshot or external image link. Keep its full resolution in the repository; consider optimized WebP/AVIF derivatives for production after visual review.
- No API keys, uploaded customer receipts or external database credentials are included. This repo contains no production source.

## Important

This is a design and interaction reference. Actual OCR values must come from the existing ReceiptSync backend; the localStorage quota exists solely to demonstrate the flow. Do not ship test controls, hardcoded extraction values, or a client-only scan allowance in production. See `INTEGRATION.md`.
