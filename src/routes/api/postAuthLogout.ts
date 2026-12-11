import fastify from "../../fastify";
import logger from "../../logger";
import authLogout from "../functions/auth/authLogout";
import { clearSessionCookie } from "../functions/session/sessionCookie";
import { SESSION_COOKIE } from "../functions/session/sessionConfig";

fastify.post("/api/auth/logout", async (request, reply) => {
  try {
    await authLogout(request.cookies[SESSION_COOKIE]);
    clearSessionCookie(reply);
    return { success: true };
  } finally {
    logger.info({ method: request.method, url: request.url }, "Route called");
  }
});
