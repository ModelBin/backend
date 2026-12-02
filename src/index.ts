import logger from "./logger"; //! Should be on top to ensure ./logs dir
import fastify from "./fastify";
import "./routes/api/getPing";
import "./routes/api/getPing";

logger.info("Starting ModelBin");

fastify.listen({ port: 3000, host: "0.0.0.0" }, function (err, address) {
    if (err) {
        fastify.log.error(err);
        process.exit(1);
    }
    fastify.log.info(`server listening on ${address}`);

    logger.info(`Server is now listening for HTTP requests`);
});
