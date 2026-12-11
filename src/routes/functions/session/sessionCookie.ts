import type { FastifyReply } from "fastify";
import config from "../../../config";
import { SESSION_COOKIE } from "./sessionConfig";

const baseOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  // Only true if ModelBin is served via HTTPS, otherwise the browser drops the cookie
  secure: config.server.secure_cookies === true,
};

export function setSessionCookie(
  reply: FastifyReply,
  token: string,
  persistent: boolean,
  ttlMs: number,
) {
  reply.setCookie(SESSION_COOKIE, token, {
    ...baseOptions,
    // No maxAge => browser session cookie. With maxAge => survives browser restarts.
    ...(persistent ? { maxAge: Math.floor(ttlMs / 1000) } : {}),
  });
}

export function clearSessionCookie(reply: FastifyReply) {
  reply.clearCookie(SESSION_COOKIE, baseOptions);
}
