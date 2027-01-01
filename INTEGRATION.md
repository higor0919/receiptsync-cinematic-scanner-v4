# Production implementation notes

## Goal and approved design

Replace the current static dashboard illustration in the marketing homepage hero with an interactive, no-account scanner. Match the approved V4 reference: retain the left headline and copy, dark navy/pink brand palette, 1672 × 941 cinematic desk photograph, dark overlays, glass card, rating pill, app links and stats strip; retain the new **Tax-ready records. Keep your receipts and expenses organized for tax season.** bullet. Maintain readable text contrast at desktop and mobile sizes, and preserve the card's position relative to the photo. Use the current site header, footer and routes rather than duplicating them.

Keep the reference unchanged. Use `index.html`, `styles.css`, and `scanner.js` as the editable implementation guides. When porting to an existing component framework, scope styles to the scanner and hero to avoid collisions (the stand-alone CSS intentionally has global selectors). Compare at 1672 × 941 and 1440 × 900, tablet, and 390px mobile widths. Preserve the mobile stacking and cropping, image alt semantics, visible focus, status announcements, and reduced-motion behavior. Replace illustrated marketing metrics with verified live-site claims if needed before launch.

## User journey

1. Anonymous visitor has 3 valid receipt scans available. No account, email or card required for this preview. A sample receipt, clearly identified as fictional, should not consume a credit.
2. Drag/drop or choose a receipt (JPG, PNG, WebP; up to 10 MB). Show the actual image preview in the scanner stage. Validate type and size without using a scan on rejection.
3. Animate scanning inside the upload card, with status messages and a progress indication. Keep animation active while OCR runs (typical 4–5 seconds); handle slow responses and network errors. On successful OCR, show the completion animation and then go to the anonymous results view. **Do not gate live OCR on a fixed five-second timeout**. The 5-second timing is a demo fixture.
4. Results stay on the marketing site (no redirect to paid portal). Show preview, merchant, date, total, tax, category, currency, editable fields, and spreadsheet preview. Use null/unknown fields when extraction is uncertain, not invented values. The Google Sheets table is illustrative until the user authorizes a real connection. Do not imply an actual sync happened. Optional copy-to-clipboard; protect exported spreadsheet cells against formula injection if exporting user-controlled values.
5. Count a successful real scan against the server-side quota. Display the remaining scans. On the third result, show the conversion CTA while preserving the result. A subsequent real scan opens the quota modal and links to existing signup. The sample remains available without spending quota. The existing trial requires payment details; preserve signup terms and avoid saying the account trial is card-free.

## Backend handoff (proposed interface; adapt to existing service)

Use the existing server-side OCR/OpenAI integration. Do not expose API secrets in browser code, bundle or repository. A possible HTTP contract, **not an existing API**, is:

- `GET /api/public/receipt-scan/quota`: returns `{ "limit": 3, "remaining": 3 }` using the server-authorized anonymous session.
- `POST /api/public/receipt-scan`: multipart upload with `receipt` and an idempotency token; returns a success result with `receipt: { merchant, date, amount, tax, category, currency }` and authoritative `quota: { limit, remaining }`. Model fields should be validated against the existing backend's schema. Use ISO date, ISO currency, decimal strings or null for money rather than floats. Keep untrusted data text-only in the UI.
- Error responses should distinguish unsupported input, too large, limit reached, throttling, extraction failure and temporary server failure. Retry failures without burning extra credits. A cancelled client request may still have succeeded server-side, so reconcile quota with the server.

Use an opaque anonymous session cookie with appropriate security settings and enforce the limit server-side. Consider privacy-conscious abuse defense (per-session/IP rate limits, bounded upload size and concurrency, bot challenges where appropriate, budget monitoring, expiration, and idempotent reservation/commit of quota). Define the renewal window with the product owner rather than quietly resetting after refresh. Check file signatures and real decoded dimensions, reject invalid content, and do not trust client MIME. Do not store raw receipt images or extracted personal information longer than the documented retention policy; disclose processing and privacy before upload. Ensure the OpenAI data handling matches current company policy. Review CSRF/CORS and secure session handling in the actual stack.

## Developer hooks in V4

- `scan()` controls the visual state, local preview, fake timing, and quota. Replace the fixed fixture and timers with the real backend promise; keep stage messages while waiting, and only use completion after successful extraction.
- `playMotion()` initializes Lottie; `stopScanVisual()` destroys animations, cancels timers and revokes object URLs. Preserve cleanup on route changes and errors.
- `renderResult()` builds the receipt and editable result UI; replace `fixture` with validated API data. `updateCount()` / `quota()` are demonstration hooks to replace with server-provided counts. Keep HTML result IDs or adapt them consistently with the framework.
- `showGate()` and `closeGate()` demonstrate the conversion modal, Escape and Tab behavior. Preserve accessible focus trapping and restoration.
- Signup links presently point to `https://app.receiptsync.net/signup?plan=monthly`; verify the current signup routes and trial terms before shipping. No changes were made to any live site, app portal or payment settings.

## Acceptance criteria before deployment

- Visual check against the unmodified reference at desktop and mobile widths; exact background, typography/spacing, color, and tax-ready copy.
- Real uploaded image preview works via drag/drop and file picker; invalid type, size and unreadable image produce actionable errors.
- The scanning animation continues across latency variations, completion only on success; failure allows retry.
- Sample works without quota spend; three successful real scans count down across reloads, concurrent requests cannot exceed limit, fourth real scan is prevented server-side. On third result the user can still review/copy the result. Test restart and private-window behavior against intended quota policy.
- Editable details and spreadsheet preview display actual returned fields, not demo fixtures; correct currency/date/money formatting.
- Signup CTA opens the existing flow; no account required to see the preview. Mobile, keyboard and screen-reader accessibility, reduced motion, and error/empty states validated.
- Remove prototype footer/reset/simulate buttons, simulation banners, fixed sample data for real uploads, and localStorage-only enforcement. Do not expose secrets.
- Instrument funnel events using the site's analytics setup (landing impression, sample/real scan start, success/error, quota reached, signup CTA click, signup completion). Do not send receipt fields or images to analytics. Compare anonymous-scan conversion vs. existing hero in an A/B test.
