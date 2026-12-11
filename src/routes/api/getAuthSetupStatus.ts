import fastify from "../../fastify";
import logger from "../../logger";
import authSetupStatus from "../functions/auth/authSetupStatus";

// Öffentlich: verrät nur, ob die Ersteinrichtung (erster Admin-Account) noch aussteht
fastify.get("/api/auth/setup-status", async (request) => {
  try {
    const { needsSetup } = await authSetupStatus();
    return { success: true, needsSetup };
  } finally {
    logger.info({ method: request.method, url: request.url }, "Route called");
  }
});
