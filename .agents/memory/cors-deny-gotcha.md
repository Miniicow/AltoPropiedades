---
name: cors deny gotcha
description: How to restrict CORS with the `cors` package without accidentally emitting a wildcard ACAO header
---

# Restricting CORS with the `cors` package

Pass an **allow-list array** to the `origin` option to restrict cross-origin
access. Do NOT deny with a custom callback that returns `callback(null, false)`.

**Why:** With `cors`, resolving the origin option to `false` makes `configureOrigin`
hit the `!options.origin` branch and emit `Access-Control-Allow-Origin: *` — the
exact opposite of denying. An array reflects the request Origin only when it
matches and omits the header otherwise.

**How to apply:**
- Use `cors({ origin: NODE_ENV === "production" ? allowedOriginsArray : true, credentials: true })`.
- Same-origin requests carry no Origin header and never need CORS, so the app
  keeps working even if the array is empty.
- Apply `cors` exactly once. A later unrestricted `app.use(cors())` overrides the
  restricted one (middleware runs in order) and reintroduces wildcard ACAO.
- The Replit **dev** proxy injects `Access-Control-Allow-Origin: *` regardless of
  app config, so local curl tests are not representative of production CORS.
  Verify CORS behavior only against a production-like run.
