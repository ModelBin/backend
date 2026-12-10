import fastify from "../../fastify";
import logger from "../../logger";

fastify.post("/api/auth/session/destroy", async (request) => {
  try {
    return {
      success: true,
    };
  } finally {
    logger.info({ method: request.method, url: request.url }, "Route called");
  }
});
