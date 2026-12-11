import { count, eq } from "drizzle-orm";
import db from "../../../db";
import { usersTable } from "../../../db/schema";
import logger from "../../../logger";

export class UserAlreadyExistsError extends Error {
  constructor(readonly field: "username" | "email") {
    super(`${field} already exists`);
    this.name = "UserAlreadyExistsError";
  }
}

/** Walks the error chain (Drizzle wraps the driver error) and returns the violated constraint */
function uniqueViolationConstraint(error: unknown): string | null {
  let current: unknown = error;
  while (current instanceof Error) {
    if ("code" in current && current.code === "23505") {
      return "constraint" in current ? String(current.constraint) : null;
    }
    current = current.cause;
  }
  return null;
}

export default async function authRegister(
  user: string,
  email: string,
  password: string,
) {
  const username = user.trim();
  const mail = email.trim().toLowerCase();

  const [existingUsername] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.username, username))
    .limit(1);
  if (existingUsername) throw new UserAlreadyExistsError("username");

  const [existingEmail] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, mail))
    .limit(1);
  if (existingEmail) throw new UserAlreadyExistsError("email");

  const pwHash = await Bun.password.hash(password);

  // The first registered user becomes admin, everybody else is a normal user.
  // isAdmin is never taken from the request.
  const [row] = await db.select({ total: count() }).from(usersTable);
  const isAdmin = (row?.total ?? 0) === 0;

  try {
    await db
      .insert(usersTable)
      .values({ username, email: mail, pwHash, isAdmin });
    logger.info({ username, isAdmin }, "User registered");
  } catch (err) {
    // Race condition: someone else was faster between the SELECT and the INSERT
    const constraint = uniqueViolationConstraint(err);
    if (constraint === "username_idx") throw new UserAlreadyExistsError("username");
    if (constraint === "email_idx") throw new UserAlreadyExistsError("email");
    throw err;
  }
}
