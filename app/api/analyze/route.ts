import { NextResponse } from "next/server";
import { canSearch } from "@/lib/access";
import { getCurrentUser } from "@/lib/firebase/session";
import { getWemixUsdRate } from "@/lib/priceRate";
import { analyzeCharacter } from "@/lib/scraper";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Bug real reportado por el dueño (dic 2026: "el analisis de cuenta dio que se excedio el
// tiempo") -- esta era la UNICA ruta de busqueda en vivo sin maxDuration propio, asi que
// Vercel la cortaba a los 10s por default. analyzeCharacter (lib/scraper.ts) dispara ~18
// pedidos en paralelo contra la API de MIR4 -- cualquier dia que esa API ande lenta se pasa
// facil de 10s. Mismo valor que ya usan las otras busquedas en vivo (pvp/mineros/legendarios).
export const maxDuration = 180;

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const gate = await canSearch(user.uid);
  if (!gate.allowed) {
    return NextResponse.json(
      { error: "Necesitas una suscripcion activa para seguir buscando", code: "PAYWALL" },
      { status: 402 },
    );
  }

  const seqOrUrl = new URL(request.url).searchParams.get("seq");
  if (!seqOrUrl || !seqOrUrl.trim()) {
    return NextResponse.json({ error: "Falta el seq o el link de xdraco" }, { status: 400 });
  }

  try {
    const [analysis, rate] = await Promise.all([analyzeCharacter(seqOrUrl), getWemixUsdRate()]);
    const precio_usd = Math.round(analysis.precioWemix * rate * 100) / 100;
    // Ultima venta: la conversion a USD usa la cotizacion ACTUAL de WEMIX, no la historica
    // al momento de esa venta (no esta disponible) -- el label en la pagina deja esto claro.
    const last_sale_usd = analysis.lastSale ? Math.round(analysis.lastSale.priceWemix * rate * 100) / 100 : null;

    return NextResponse.json({ ...analysis, precio_usd, last_sale_usd });
  } catch (err) {
    // No logueaba nada -- cuando esto falla de verdad (API de MIR4 caida/lenta), no habia
    // forma de confirmarlo despues en los logs de Vercel, solo el reporte a ojo del dueño.
    console.error(`api/analyze: fallo analizando seq=${seqOrUrl}:`, err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo analizar la cuenta" },
      { status: 400 },
    );
  }
}
