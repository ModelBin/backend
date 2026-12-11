import {
  pgTable,
  uniqueIndex,
  uuid,
  text,
  boolean,
  index,
  timestamp,
} from "drizzle-orm/pg-core";

// Internal stuff + auth related
export const usersTable = pgTable(
  "users",
  {
    id: uuid().notNull().primaryKey().defaultRandom(),
    username: text().notNull(),
    email: text(), // always stored lowercase
    pwHash: text(),
    isAdmin: boolean().notNull().default(false),
  },
  (table) => [
    uniqueIndex("username_idx").on(table.username),
    uniqueIndex("email_idx").on(table.email),
  ],
);

// Server-side sessions. `id` is the SHA-256 hash of the cookie token,
// the plain token only ever exists in the browser cookie.
export const sessionsTable = pgTable(
  "sessions",
  {
    id: text().primaryKey(),
    userId: uuid()
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    persistent: boolean().notNull().default(false), // "stay logged in"
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    userAgent: text(),
  },
  (table) => [
    index("sessions_user_idx").on(table.userId),
    index("sessions_expires_idx").on(table.expiresAt),
  ],
);
