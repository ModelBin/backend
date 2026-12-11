import { count } from "drizzle-orm";
import db from "../../../db";
import { usersTable } from "../../../db/schema";

/**
 * needsSetup = true, solange noch kein einziger Benutzer existiert.
 * Dann ist die nächste Registrierung die Ersteinrichtung und erzeugt den Admin.
 * Einzige Quelle der Wahrheit: wird vom Status-Endpoint und von authRegister genutzt.
 */
export default async function authSetupStatus() {
  const [row] = await db.select({ total: count() }).from(usersTable);
  return { needsSetup: (row?.total ?? 0) === 0 };
}
