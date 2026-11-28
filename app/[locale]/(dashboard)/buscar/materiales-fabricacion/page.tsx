"use client";

import { useTranslations } from "next-intl";
import RichCategorySearch from "@/app/RichCategorySearch";

// Materiales de Fabricacion: ingredientes crudos de recoleccion/crafteo (Acero, Platino,
// piedras, gemas, materiales de dragon) -- antes vivia como una pestaña de "familia"
// dentro de Inventario junto a otras 4, ahora es su propia pagina (pedido explicito del
// dueño, nov 2026: "porque no mejor les hacemos sus propias secciones... mas libertad
// creativa para cada seccion"). Misma categoria de preset que Materiales de Crecimiento
// ("materials"), separadas por subcategory via subcategoryAllowlist.
export default function BuscarMaterialesFabricacionPage() {
  const t = useTranslations("BuscarMaterialesFabricacion");
  return (
    <RichCategorySearch
      categories={["materials"]}
      subcategoryAllowlist={["crafting", "herbs", "gems", "dragon"]}
      jobCategory="materials-fabrication"
      defaultItemFilters={[]}
      itemsSectionTitle={t("itemsSectionTitle")}
      itemsSectionHint={t("itemsSectionHint")}
    />
  );
}
