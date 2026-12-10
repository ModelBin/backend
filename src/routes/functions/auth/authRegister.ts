import { client } from  '../../../db'
import { drizzle } from "drizzle-orm/bun-sql";
import { eq, sql } from "drizzle-orm";
import { usersTable } from "../../../db/schema";

import logger from '../../../logger';

const db = drizzle({ client })

export class UserAlreadyExistsError extends Error {
    constructor(readonly field: "username" | "email") {
        super(`${field} already exists`)
        this.name = "UserAlreadyExistsError"
    }
}

function isUsernameUniqueViolation(error: unknown): boolean {
    let current: unknown = error

    while (current instanceof Error) {
        if (
            "code" in current &&
            current.code === "23505" &&
            "constraint" in current &&
            current.constraint === "username_idx"
        ) {
            return true
        }
        current = current.cause
    }

    return false
}

export default async function authRegister(user: string, email: string, password: string, isAdmin: boolean) {
    logger.info("Checking if username already exists.")
    const [existingUsername] = await db
        .select({ id: usersTable.id })
        .from(usersTable)
        .where(eq(usersTable.username, user))
        .limit(1)
    if (existingUsername) {
        throw new UserAlreadyExistsError("username")
    }

    logger.info("Checking if email already exists.")
    const [existingEmail] = await db
        .select({ id: usersTable.id })
        .from(usersTable)
        .where(eq(usersTable.email, email))
        .limit(1)
    if (existingEmail) {
        throw new UserAlreadyExistsError("email")
    }

    logger.info("Insert userdata into users Table")
    try {
        logger.info("Writing userdata")
        await db.execute(sql`INSERT INTO users (username, email, "pwHash", "isAdmin") VALUES(${user}, ${email}, ${password}, ${isAdmin})`)
        logger.info("Finished writing userdata")
    } catch (err) {
        if (isUsernameUniqueViolation(err)) {
            throw new UserAlreadyExistsError("username")
        }
        logger.error(err)
        logger.fatal("Insertion of userdata failed. See the error above.")
        throw err
    }
}
