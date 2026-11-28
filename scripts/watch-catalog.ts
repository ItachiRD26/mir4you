// Equivalente local al cron de Vercel (ver vercel.json + app/api/cron/catalog-scan/route.ts)
// para tener el catalogo completo cacheado en Firestore YA, antes de deployar nada.
//
// Uso: npm run watch:catalog
//
// Corre scanFullCatalog() en loop cada 10 minutos (mismo intervalo que el cron) hasta que
// se lo corte a mano (Ctrl+C). Cada tick retoma solo donde se quedo el anterior via
// job_state/catalog-scan -- no hace falta que termine el catalogo entero en un solo tick
// para que esto funcione bien, igual que en produccion.
import path from "node:path";

// Carga .env.local ANTES de importar nada que dependa de Firebase Admin. Tiene que ser
// asi de explicito (dynamic import mas abajo, no un import estatico arriba del archivo)
// porque los imports estaticos se resuelven antes de que corra cualquier otro codigo del
// modulo -- si scanFullCatalog se importara arriba, lib/firebase/admin.ts ya intentaria
// leer FIREBASE_PROJECT_ID/etc de process.env antes de que este bloque llegue a setearlas.
try {
  process.loadEnvFile(path.join(process.cwd(), ".env.local"));
} catch {
  // .env.local no existe en este entorno (ej. las env vars ya vienen seteadas de otra
  // forma) -- no es fatal, seguimos y que falle mas adelante si de verdad faltan.
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Mismo intervalo que el cron de Vercel (vercel.json: "*/10 * * * *") -- asi el loop local
// tiene el mismo efecto de refresco que tendria el cron ya deployado.
const TICK_INTERVAL_MS = 10 * 60 * 1000;

async function main() {
  const { scanFullCatalog } = await import("../lib/engine/catalogScan");

  console.log(`[watch-catalog] arrancando -- un tick cada ${TICK_INTERVAL_MS / 60_000} minutos. Ctrl+C para cortar.`);

  while (true) {
    const startedAt = new Date();
    try {
      const summary = await scanFullCatalog();
      console.log(
        `[watch-catalog] ${startedAt.toISOString()} -- chunks ${summary.chunksProcessed}/${summary.totalChunks} ` +
          `encontrados=${summary.found} escritos=${summary.written} errores=${summary.errors} podados=${summary.pruned} ` +
          `cursor=${summary.cursor} cycleId=${summary.cycleId}${summary.completedFullCycle ? " (vuelta completa)" : ""}`,
      );
    } catch (err) {
      console.error(`[watch-catalog] ${startedAt.toISOString()} -- el tick fallo por completo:`, err);
    }
    await sleep(TICK_INTERVAL_MS);
  }
}

main();
