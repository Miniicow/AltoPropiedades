---
name: Print-to-PDF view isolation
description: How to add a printable/PDF-export view without breaking printing on every other page.
---

To make one route print cleanly to PDF (via `window.print()`), the common trick is global `@media print { body * { visibility:hidden } #target,#target * { visibility:visible } }`. The danger: applied to bare `body *`, it makes EVERY other page print blank.

**Why:** the print stylesheet is global. Any page without the `#target` node prints nothing.

**How to apply:** Scope every print isolation rule to a body class (e.g. `body.ficha-active ...`) and toggle that class only while the print view is mounted (`useEffect` add on mount, remove on cleanup). Keep `@page { size; margin }` global (harmless default). Add `print-color-adjust: exact` on the printed container so badges/background colors render in the PDF. This is the pattern used by the admin property "Ficha Técnica".
