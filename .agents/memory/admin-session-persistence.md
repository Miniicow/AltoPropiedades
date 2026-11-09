---
name: Admin session persistence
description: Why administrator sessions must survive process changes in production.
---

Administrator sessions must use a shared persistent store, not the default express-session MemoryStore.

**Why:** Production runs on Autoscale. An investigation on 2026-11-09 found successful logins followed by unauthorized administrator requests while inventory remained intact. Per-process session storage cannot preserve authentication across process replacement or multiple instances.

**How to apply:** Preserve shared PostgreSQL session storage when modifying authentication. Verify that independently constructed stores can restore the same session. Apply session-table schema changes through development schema updates and the normal Publish flow, never startup-time DDL.
