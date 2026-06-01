---
name: shadcn Select in async edit forms must be controlled
description: Why edit forms that load data via form.reset must use value=, not defaultValue=, on shadcn/Radix Select.
---

In react-hook-form edit forms where existing data is loaded asynchronously (fetch -> `form.reset(data)` in an effect), shadcn/Radix `Select` must be controlled with `value={field.value}`, NOT `defaultValue={field.value}`.

**Why:** `defaultValue` is uncontrolled — Radix reads it only at mount. The component mounts with the RHF *default* (e.g. first enum value) before the async data arrives; when `form.reset` later updates `field.value`, the Select ignores the changed `defaultValue` and keeps showing the stale default. Visually (and in the user's perception) the field "changes" the saved type/status on edit.

**How to apply:** For any `<Select>` bound to RHF in a form that can be in edit mode, use `value={field.value}` (or `value={field.value ?? sentinel}` for nullable). Create-only forms can use either, but prefer `value=` for consistency. This bit propertyType and judicialStatus in the admin property form; productoVenta was already correct because it used `value=`.
