import { createHash, randomBytes } from "node:crypto";
import db from "../../../db";
import { sessionsTable } from "../../../db/schema";
import { ttlFor } from "./sessionConfig";

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export default async function sessionCreate(
  userId: string,
  persistent: boolean,
  userAgent?: string,
) {
  const token = randomBytes(32).toString("base64url");
  const ttlMs = ttlFor(persistent);

  await db.insert(sessionsTable).values({
    id: hashToken(token),
    userId,
    persistent,
    userAgent: userAgent?.slice(0, 300),
    expiresAt: new Date(Date.now() + ttlMs),
  });

  return { token, ttlMs };
}
