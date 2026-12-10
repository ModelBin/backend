import fastify from "../../fastify";
import logger from "../../logger";

import authRegister, { UserAlreadyExistsError } from '../functions/auth/authRegister'

interface RegisterBody {
  user: string
  email: string
  password: string
  isadmin: boolean
}

fastify.post<{ Body: RegisterBody }>("/api/auth/register", async (request, reply) => {
  const { user, email, password, isadmin } = request.body

  if (typeof user !== "string" || user.trim() === "") {
    logger.error("Username not set.")
    return reply.code(400).send({ success: false, error: "Username not set." })
  }
  if (typeof email !== "string" || email.trim() === "") {
    logger.error("Email not set.")
    return reply.code(400).send({ success: false, error: "Email not set." })
  }
  if (typeof password !== "string" || password.length === 0) {
    logger.error("Password not set.")
    return reply.code(400).send({ success: false, error: "Password not set." })
  }
  if (typeof isadmin !== "boolean") {
    logger.error("Isadmin option not set.")
    return reply.code(400).send({ success: false, error: "Isadmin option not set." })
  }

  try {
    await authRegister(user, email, password, isadmin)
    return {
      success: true,
    };
  } catch (err) {
    if (err instanceof UserAlreadyExistsError) {
      const field = err.field === "username" ? "Username" : "Email"
      return reply.code(409).send({ success: false, error: `${field} already exists.` })
    }
    throw err
  } finally {
    logger.info({ method: request.method, url: request.url }, "Route called");
  }
});
