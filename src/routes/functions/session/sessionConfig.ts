export const SESSION_COOKIE = "modelbin_session";

// Normal login: session cookie (gone when the browser closes), server-side limit 12h (sliding)
export const TTL_NORMAL_MS = 12 * 60 * 60 * 1000;
// "Stay logged in": persistent cookie, 30 days (sliding)
export const TTL_PERSISTENT_MS = 30 * 24 * 60 * 60 * 1000;

export function ttlFor(persistent: boolean) {
  return persistent ? TTL_PERSISTENT_MS : TTL_NORMAL_MS;
}
