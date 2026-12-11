import Fastify from "fastify";
import path from "path";

import RateLimiter from "@fastify/rate-limit";
import fastifyCors from "@fastify/cors";
import fastifyCookie from "@fastify/cookie";

import meta_raw from "../meta.yml";
import MetaZ from "./types/meta.yml.ts";

import logger from "./logger.ts";

logger.info("Starting Fastify init");

const meta = MetaZ.parse(meta_raw);

if (meta.is_dev) {
  logger.info("Setting up CORS rules for dev");
}

const fastify = Fastify({
  logger: {
    file: path.join(process.cwd(), "logs", "modelbin-server.log"),
  },
  requestTimeout: 5 * 60 * 1000, // 5 minutes für längere yt-dlp operations
});

await fastify.register(RateLimiter, {
  allowList: [],
  max: 50,
  timeWindow: 1000 * 60, // 1 minute
});

// Cookies (session handling)
await fastify.register(fastifyCookie);

// Set up CORS in dev mode.
// Cookies only work with credentials: true, and then origin must NOT be "*".
// `true` reflects the origin of the request (e.g. the Vite dev server).
// In production the frontend should be served from the same origin (reverse proxy), no CORS needed.
if (meta.is_dev) {
  await fastify.register(fastifyCors, {
    origin: true,
    credentials: true,
    methods: [
      "GET",
      "POST",
      "PUT",
      "OPTIONS",
      "HEAD",
      "PATCH",
      "DELETE",
      "TRACE",
    ],
  });
}

// Globaler Error Handler für unbehandelte Fehler
fastify.setErrorHandler((error, request, reply) => {
  logger.error({ err: error }, "Unhandled error");

  // Bereits vom Route-Handler behandelte Fehler skip
  if (reply.statusCode < 400) {
    reply.statusCode = 500;
  }

  let errorMessage = "Internal Server Error";
  if (error instanceof Error) {
    errorMessage = error.message;
  } else if (typeof error === "string") {
    errorMessage = error;
  }

  reply.send({
    success: false,
    error: errorMessage,
  });
});

export default fastify;
