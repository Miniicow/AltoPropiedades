import { index, json, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";

export const adminSessionsTable = pgTable(
  "admin_sessions",
  {
    sid: varchar("sid", { length: 255 }).primaryKey(),
    sess: json("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("admin_sessions_expire_idx").on(table.expire)],
);
