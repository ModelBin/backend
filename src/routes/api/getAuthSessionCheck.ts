import fastify from "../../fastify";
import logger from "../../logger";

fastify.get("/api/auth/session/check", async (request) => {
  try {
    return {
      success: true,
    };
  } finally {
    logger.info({ method: request.method, url: request.url }, "Route called");
  }
});
