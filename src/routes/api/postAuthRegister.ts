import * as z from "zod";
import fastify from "../../fastify";
import logger from "../../logger";
import authRegister, {
  UserAlreadyExistsError,
} from "../functions/auth/authRegister";

const RegisterBodyZ = z.object({
  user: z.string().trim().min(1, "Username not set.").max(64),
  email: z.email("Invalid email.").max(254),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
});

fastify.post("/api/auth/register", async (request, reply) => {
  try {
    const body = RegisterBodyZ.safeParse(request.body);
    if (!body.success) {
      return reply
        .code(400)
        .send({ success: false, error: body.error.issues[0]!.message });
    }

    try {
      await authRegister(body.data.user, body.data.email, body.data.password);
      return { success: true };
    } catch (err) {
      if (err instanceof UserAlreadyExistsError) {
        const field = err.field === "username" ? "Username" : "Email";
        return reply
          .code(409)
          .send({ success: false, error: `${field} already exists.` });
      }
      throw err;
    }
  } finally {
    logger.info({ method: request.method, url: request.url }, "Route called");
  }
});
