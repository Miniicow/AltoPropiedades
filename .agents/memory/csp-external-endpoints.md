---
name: CSP must allow external endpoints the app actually calls
description: Production CSP checklist for this app — browser-side external connections that connect-src/img-src/frame-src must permit
---

# CSP allow-list for real external endpoints

When tightening the production Content-Security-Policy, audit every browser-side
external connection first. A `connect-src 'self'` policy silently breaks direct
uploads.

**Why:** Admin image uploads PUT files from the browser straight to a presigned
`https://storage.googleapis.com/...` URL. After hardening CSP to
`connect-src 'self'`, production uploads failed ("imagen(es) no se pudieron
subir") while the presign API call itself returned 200 — the failure is
client-side (browser blocks the fetch), so server logs show no error.

**How to apply:**
- `connect-src` needs `'self' https://storage.googleapis.com` (presigned uploads).
- `img-src` needs `https://images.unsplash.com` (hero/fallback images) + `data:`.
- `frame-src` needs `https://maps.google.com https://www.google.com` (map embed).
- CSP response headers only apply to the published site, not the dev preview —
  test upload/map/images in production after republishing.
- When a feature "works in dev but fails after publishing" with a 200 on the API
  call, suspect CSP blocking the follow-up browser request.
