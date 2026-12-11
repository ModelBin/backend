import { and, eq, lt, ne } from "drizzle-orm";
import db from "../../../db";
import { sessionsTable } from "../../../db/schema";
import logger from "../../../logger";
import { hashToken } from "./sessionCreate";

export default async function sessionDestroy(token: string) {
  await db.delete(sessionsTable).where(eq(sessionsTable.id, hashToken(token)));
}

/** E.g. after a password change: log out everywhere (optionally except the current session) */
export async function sessionDestroyAllForUser(
  userId: string,
  exceptToken?: string,
) {
  await db
    .delete(sessionsTable)
    .where(
      exceptToken
        ? and(
            eq(sessionsTable.userId, userId),
            ne(sessionsTable.id, hashToken(exceptToken)),
          )
        : eq(sessionsTable.userId, userId),
    );
}

export async function sessionCleanupExpired() {
  await db.delete(sessionsTable).where(lt(sessionsTable.expiresAt, new Date()));
  logger.info("Cleaned up expired sessions");
}
