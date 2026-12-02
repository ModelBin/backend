import fastify from "../../fastify";

fastify.get("/api/ping", async () => {
  return {
    body: 'pong by modelbin-backend'
  };
});
