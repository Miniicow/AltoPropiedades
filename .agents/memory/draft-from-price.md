---
name: Draft state derived from price presence
description: How Alto Propiedades decides published vs draft, and the admin-fetch gotcha it creates.
---

# Publication state is derived from `price`, not a separate flag

A property with `price == null` is a **draft**: hidden from the entire public site. A property with a price is **published**. There is no separate `published` column — the presence of `price` is the single source of truth.

**Why:** The user wanted to create/bulk-import properties before pricing is known, keeping them out of public view until a price is set, without managing an extra status field.

**How to apply:**
- Public endpoints (`/properties`, `/properties/featured`, `/properties/states`, `/properties/:id`) must filter with `isNotNull(price)` / return 404 when price is null. Any NEW public endpoint that exposes property data must add the same filter or it will leak drafts.
- Admin views (edit form, ficha) must fetch via the **admin** detail endpoint (`adminGetProperty` → `/admin/properties/:id`), never the public `getProperty`. The public one 404s on drafts, which would make drafts uneditable (you couldn't open one to add a price). This bit us once.
- `formatCurrency` only accepts `number`; use the `formatPrice` helper (returns "Precio a consultar" on null) anywhere price may be null.
