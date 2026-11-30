// Separado de session.ts a proposito (nov 2026): session.ts importa adminAuth de ./admin,
// que inicializa el Admin SDK de Firebase a nivel de modulo (side-effect en el import, no
// perezoso) -- firebase-admin no corre en el runtime Edge. proxy.ts (el Middleware de
// Next, Edge por default) solo necesita este nombre de cookie, pero como antes lo
// importaba de session.ts, arrastraba TODO el Admin SDK al bundle de Edge y rompia en
// produccion (confirmado via logs reales de Vercel: "/" y "/en" devolvian 500, mientras
// que las rutas API -- que no pasan por el matcher del middleware -- respondian bien).
// Este archivo no importa nada de firebase-admin, asi que es seguro para Edge.
// Rebrand nov 2026 (MIR4YOU -> MIR4Hunter): cambiar este string desloguea a cualquiera que
// tenga la cookie vieja (el proxy ya no la va a encontrar) -- no hay migracion, simplemente
// vuelve a pedir login. Aceptable, no hay usuarios activos todavia en produccion real.
export const SESSION_COOKIE_NAME = "mir4hunter_session";
