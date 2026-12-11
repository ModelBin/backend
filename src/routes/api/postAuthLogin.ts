import * as z from "zod";
import fastify from "../../fastify";
import logger from "../../logger";
import authLogin from "../functions/auth/authLogin";
import { setSessionCookie } from "../functions/session/sessionCookie";

const LoginBodyZ = z.object({
  user: z.string().min(1).max(254), // username or email
  password: z.string().min(1).max(128),
  stayLoggedIn: z.boolean().default(false),
});

fastify.post(
  "/api/auth/login",
  {
    // Much stricter than the global limit (brute force protection)
    config: { rateLimit: { max: 5, timeWindow: "1 minute" } },
  },
  async (request, reply) => {
    try {
      const body = LoginBodyZ.safeParse(request.body);
      if (!body.success) {
        return reply
          .code(400)
          .send({ success: false, error: "Username or password not set." });
      }

      const session = await authLogin(
        body.data.user,
        body.data.password,
        body.data.stayLoggedIn,
        request.headers["user-agent"],
      );
      if (!session) {
        return reply
          .code(401)
          .send({ success: false, error: "Wrong username or password." });
      }

      setSessionCookie(reply, session.token, session.persistent, session.ttlMs);
      return { success: true };
    } finally {
      logger.info({ method: request.method, url: request.url }, "Route called");
    }
  },
);
