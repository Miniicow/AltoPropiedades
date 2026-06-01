---
name: Nullable enum fields via OpenAPI + orval
description: How orval generates TS types for an optional/nullable enum property, and the type pitfalls when consuming them.
---

When an OpenAPI property is a nullable enum (`type: ["string","null"]` with `null` included in the `enum` list) and the column is optional:

- orval generates the entity/Create/Update enum *type* as `EnumValues | null` (e.g. `PropertyProductoVenta`, `CreatePropertyBodyProductoVenta` both include `| null`). The exported const object itself only has the real values (no null).
- A query-param filter enum (non-null, optional) generates a SEPARATE, non-null type, e.g. `ListPropertiesProductoVenta`. It is nominally distinct from `CreatePropertyBody*` even though the string literals match.

Pitfalls when consuming:
- A label map `Record<Enum, string>` fails (TS2344: null not a valid key). Use `Record<NonNullable<Enum>, string>`.
- A catalog filter `useState`/query param must be typed with the *query-param* enum (`ListProperties*`), NOT the `CreatePropertyBody*` one, or you get TS2345/TS2322 because the create type carries `| null`.

**Why:** orval derives a distinct generated type per schema location; nullable schemas bake `| null` into the type but not the const.
**How to apply:** for any new nullable enum field, key label records with `NonNullable<...>` and use the operation-specific generated enum type for each consumer (filter vs form vs response).
