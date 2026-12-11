import { eq, or } from "drizzle-orm";
import db from "../../../db";
import { usersTable } from "../../../db/schema";
import sessionCreate from "../session/sessionCreate";

// Used to keep the timing the same if the user does not exist
const DUMMY_HASH = await Bun.password.hash("modelbin-dummy-password");

/** Returns a new session or null if the credentials are wrong (never tells which part was wrong) */
export default async function authLogin(
  identifier: string,
  password: string,
  stayLoggedIn: boolean,
  userAgent?: string,
) {
  const id = identifier.trim();

  const [user] = await db
    .select({
      id: usersTable.id,
      pwHash: usersTable.pwHash,
    })
    .from(usersTable)
    .where(
      or(eq(usersTable.username, id), eq(usersTable.email, id.toLowerCase())),
    )
    .limit(1);

  const valid = await Bun.password.verify(
    password,
    user?.pwHash ?? DUMMY_HASH,
  );
  if (!user || !user.pwHash || !valid) return null;

  const { token, ttlMs } = await sessionCreate(
    user.id,
    stayLoggedIn,
    userAgent,
  );
  return { token, ttlMs, persistent: stayLoggedIn };
}
