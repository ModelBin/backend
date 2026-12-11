import fastify from "../../fastify";
import logger from "../../logger";
import { requireAuth } from "../../utils/requireAuth";

// The React app calls this on startup: 200 + user => logged in, 401 => show login page
fastify.get(
  "/api/auth/session/check",
  { preHandler: requireAuth },
  async (request) => {
    try {
      return { success: true, user: request.user };
    } finally {
      logger.info({ method: request.method, url: request.url }, "Route called");
    }
  },
);
