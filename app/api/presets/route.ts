import { NextResponse } from "next/server";
import { CLASS_OPTIONS, GRADE_OPTIONS, ITEM_PRESETS, REGION_OPTIONS, RESOURCE_OPTIONS, TIER_OPTIONS } from "@/lib/presets";
import { ITEM_IMAGES } from "@/lib/itemImages";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Estos presets son "cualquier X" (union de muchos items reales distintos via un regex
// grande), no un item puntual -- el icono real que agarra el survey es solo el primero
// que matcheo, asi que termina pareciendo un item random (ej. una piedra preciosa) sin
// relacion con lo que el preset realmente representa. Mejor mostrar siempre el icono
// generico de categoria para estos, nunca un icono real puntual.
const BROAD_CATCHALL_PRESET_IDS = new Set(["magic-stones-spirit-pieces"]);

// "craftable-materials" sigue existiendo en ITEM_PRESETS (lo sigue usando
// app/api/search/legendarios/route.ts como filtro fijo server-side), pero se oculta del
// picker: es un catch-all redundante ahora que cada material tiene su propio preset
// puntual (steel, old-silver, herb-root, etc) -- mostrarlo en la UI era confuso (ver
// feedback del usuario, nov 2026). Mismo criterio para "equipment" (el catch-all
// "cualquier pieza" general, que caia en el grupo "Other" del picker de Equipamiento) y
// "ancient-treasure-accessory" (su equivalente dentro de Tesoro Ancestral, que quedaba
// duplicado visualmente al lado de sus 4 piezas individuales -- Anillo/Collar/Brazalete/
// Aretes): pedido explicito del dueño, nov 2026, viendo el picker real: "el other lo
// puedes quitar no es necesario porque ya estan los tesoros ancestrales".
const HIDDEN_FROM_UI_PRESET_IDS = new Set(["craftable-materials", "equipment", "ancient-treasure-accessory"]);

export async function GET() {
  return NextResponse.json({
    presets: ITEM_PRESETS.filter(({ id }) => !HIDDEN_FROM_UI_PRESET_IDS.has(id)).map(
      ({ id, label, description, category, gradeable, gradeCap, subcategory }) => {
        const rawImages = BROAD_CATCHALL_PRESET_IDS.has(id) ? null : (ITEM_IMAGES[id] ?? null);
        // Un preset con muy poca presencia real (los Mystical Piece mas raros, por
        // ejemplo) puede no salir ni una vez en la muestra de una encuesta puntual --
        // {} (objeto vacio, no null) haria que el picker no muestre NINGUN tile para ese
        // preset (peor que el bug original de tiles vacios). Si no hay ninguna imagen
        // confirmada, se trata igual que "sin datos" (null) y el picker cae al gradeCap
        // de siempre en vez de quedarse sin tiles.
        const images = rawImages && Object.keys(rawImages).length > 0 ? rawImages : null;
        return {
          id,
          label,
          description,
          category,
          gradeable,
          gradeCap: gradeCap ?? null,
          subcategory: subcategory ?? null,
          images,
        };
      },
    ),
    grades: GRADE_OPTIONS,
    tiers: TIER_OPTIONS,
    resources: RESOURCE_OPTIONS,
    classes: CLASS_OPTIONS,
    regions: REGION_OPTIONS,
  });
}
