import type { FastifyReply, FastifyRequest } from "fastify";
import {
  clearSessionCookie,
  setSessionCookie,
} from "../routes/functions/session/sessionCookie";
import { SESSION_COOKIE } from "../routes/functions/session/sessionConfig";
import sessionCheck, {
  type AuthUser,
} from "../routes/functions/session/sessionCheck";

declare module "fastify" {
  interface FastifyRequest {
    user?: AuthUser;
  }
}

/** preHandler: rejects requests without a valid session, sets request.user otherwise */
export async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
  const token = req.cookies[SESSION_COOKIE];
  if (!token) {
    return reply.code(401).send({ success: false, error: "Not authenticated." });
  }

  const result = await sessionCheck(token);
  if (!result) {
    clearSessionCookie(reply);
    return reply.code(401).send({ success: false, error: "Not authenticated." });
  }

  req.user = result.user;

  if (result.refreshedTtlMs && result.persistent) {
    setSessionCookie(reply, token, true, result.refreshedTtlMs);
  }
}

/** preHandler for admin routes: use as [requireAuth, requireAdmin] */
export async function requireAdmin(req: FastifyRequest, reply: FastifyReply) {
  if (!req.user?.isAdmin) {
    return reply.code(403).send({ success: false, error: "Forbidden." });
  }
}
