import sessionDestroy from "../session/sessionDestroy";

export default async function authLogout(token: string | undefined) {
  if (token) await sessionDestroy(token);
}
