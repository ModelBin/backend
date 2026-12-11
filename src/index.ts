import logger from "./logger"; //! Should be on top to ensure ./logs dir
import fastify from "./fastify";
import { migrateDB } from "./db";
import { sessionCleanupExpired } from "./routes/functions/session/sessionDestroy";

import meta from "../meta.yml";
import config from "./config";

logger.info("Starting ModelBin");

// Initialize database
if (meta.execution.disable_db) {
  logger.info("Detected CI run, skipping database migrations");
} else {
  await migrateDB();
}

// Remove expired sessions on startup and then hourly
if (!meta.execution.disable_db) {
  await sessionCleanupExpired();
  setInterval(
    () => sessionCleanupExpired().catch((err) => logger.error(err)),
    60 * 60 * 1000,
  );
}

//Register routes
await import("./routes/all");
logger.info("Registered all routes");

await fastify.ready();

// Start webserver
if (meta.execution.server_disable_listening) {
  logger.warn(
    "Because server_disable_listening is set to true, the server won't answer HTTP requests",
  );
} else {
  try {
    await fastify.listen({ port: config.server.port, host: "0.0.0.0" });
  } catch (err) {
    fastify.log.error(err);
    logger.fatal(
      "Webserver was not able to start. See the jimce-server.log file for more information",
    );
    process.exit(1);
  } finally {
    logger.info(
      `Webserver is listening for HTTP requests on port: ${config.server.port}`,
    );
  }
}
