import fastify from "../../fastify";
import logger from "../../logger";

fastify.post("/api/auth/login", async (request) => {
  try {
    return {
      success: true,
    };
  } finally {
    logger.info({ method: request.method, url: request.url }, "Route called");
  }
});
