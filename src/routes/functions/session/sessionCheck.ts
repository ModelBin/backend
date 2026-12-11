import { eq } from "drizzle-orm";
import db from "../../../db";
import { sessionsTable, usersTable } from "../../../db/schema";
import { ttlFor } from "./sessionConfig";
import { hashToken } from "./sessionCreate";

export interface AuthUser {
  id: string;
  username: string;
  isAdmin: boolean;
}

export interface SessionCheckResult {
  user: AuthUser;
  persistent: boolean;
  /** Set if the session was extended, the cookie has to be refreshed then */
  refreshedTtlMs?: number;
}

export default async function sessionCheck(
  token: string,
): Promise<SessionCheckResult | null> {
  const sessionId = hashToken(token);

  const [row] = await db
    .select({
      expiresAt: sessionsTable.expiresAt,
      persistent: sessionsTable.persistent,
      userId: usersTable.id,
      username: usersTable.username,
      isAdmin: usersTable.isAdmin,
    })
    .from(sessionsTable)
    .innerJoin(usersTable, eq(usersTable.id, sessionsTable.userId))
    .where(eq(sessionsTable.id, sessionId))
    .limit(1);

  if (!row) return null;

  const remaining = row.expiresAt.getTime() - Date.now();
  if (remaining <= 0) {
    await db.delete(sessionsTable).where(eq(sessionsTable.id, sessionId));
    return null;
  }

  const user: AuthUser = {
    id: row.userId,
    username: row.username,
    isAdmin: row.isAdmin,
  };

  // Sliding expiration: extend once less than half of the lifetime is left
  const ttlMs = ttlFor(row.persistent);
  if (remaining < ttlMs / 2) {
    await db
      .update(sessionsTable)
      .set({ expiresAt: new Date(Date.now() + ttlMs) })
      .where(eq(sessionsTable.id, sessionId));
    return { user, persistent: row.persistent, refreshedTtlMs: ttlMs };
  }

  return { user, persistent: row.persistent };
}
