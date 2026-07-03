---
name: Radix Select spurious empty onValueChange
description: Radix Select 2.2.x fires onValueChange("") inside forms after programmatic value changes, wiping RHF state.
---

# Radix Select spurious `onValueChange("")`

Rule: every shadcn/Radix `Select` rendered inside a `<form>` whose value can change programmatically (e.g. react-hook-form `form.reset()` with async-loaded data) must guard its handler: `onValueChange={(val) => { if (val !== "") field.onChange(val); }}`.

**Why:** Known bug in `@radix-ui/react-select` 2.2.x (radix-ui/primitives #3135, #3693, #2625): the hidden native `<select>` used for form integration emits a spurious change with `""` when the controlled value updates without user interaction. This silently overwrites the loaded value with `""`, the trigger shows the placeholder, and zod enum validation fails with `received ''`. Fields whose loaded value equals the form default are unaffected, which makes the bug look intermittent.

**How to apply:** Add the empty-string guard to any new Select in edit forms; `""` is never a legitimate option value (use a sentinel like `"none"` for null). Diagnosed empirically 2026-07: reset set the correct value, then `onValueChange("")` fired with no interaction. If Radix ships a fix upstream, guards can be removed after re-testing.

Companion rule (already in memory): these Selects also need controlled `value=`, not `defaultValue=`.
