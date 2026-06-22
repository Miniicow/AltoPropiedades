---
name: Print-to-PDF view isolation
description: How to add a printable/PDF-export view without breaking printing on every other page.
---

To make one route print cleanly to PDF (via `window.print()`), the common trick is global `@media print { body * { visibility:hidden } #target,#target * { visibility:visible } }`. The danger: applied to bare `body *`, it makes EVERY other page print blank.

**Why:** the print stylesheet is global. Any page without the `#target` node prints nothing.

**How to apply:** Scope every print isolation rule to a body class (e.g. `body.ficha-active ...`) and toggle that class only while the print view is mounted (`useEffect` add on mount, remove on cleanup). Keep `@page { size; margin }` global (harmless default). Add `print-color-adjust: exact` on the printed container so badges/background colors render in the PDF. This is the pattern used by the admin property "Ficha Técnica".

**Clickable hyperlinks in Save-as-PDF:** the `visibility:hidden`+`position:absolute` extraction trick DROPS Chrome's PDF link annotations — `<a href>` becomes dead text in the saved PDF. Also, never render the URL via `::after { content: attr(href) }` to "show" it: generated content is never link-annotated either. To keep a real clickable hyperlink, render the printable subtree a second time via `createPortal` into `document.body` (wrapped in a uniquely-id'd div), and in print hide `#root` with `display:none` and show the portal in NORMAL static flow (no visibility/absolute). Real anchor text in static flow = clickable link in the PDF. Tradeoff: the printable content renders twice (images can be fetched twice) — acceptable for the ficha.
