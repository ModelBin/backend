import fastify from "../../fastify";
import logger from "../../logger";

fastify.get("/api/ping", async (request) => {
  try {
    return {
      body: "pong by modelbin-backend",
    };
  } finally {
    logger.info({ method: request.method, url: request.url }, "Route called");
  }
});
