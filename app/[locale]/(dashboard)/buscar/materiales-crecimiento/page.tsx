"use client";

import { useTranslations } from "next-intl";
import RichCategorySearch from "@/app/RichCategorySearch";

// Materiales de Crecimiento: progresion/mejora de equipo (piedras de desarrollo,
// pergaminos encantadores, entrenamiento, ascenso, antiguedad, reforja de dragon,
// infusion) -- ver comentario de BuscarMaterialesFabricacionPage, misma division.
export default function BuscarMaterialesCrecimientoPage() {
  const t = useTranslations("BuscarMaterialesCrecimiento");
  return (
    <RichCategorySearch
      categories={["materials"]}
      subcategoryAllowlist={[
        "growth-stones",
        "enchant-scrolls",
        "training",
        "ascension",
        "antiquity",
        "dragon-reforge",
        "infusion",
      ]}
      jobCategory="materials-growth"
      defaultItemFilters={[]}
      itemsSectionTitle={t("itemsSectionTitle")}
      itemsSectionHint={t("itemsSectionHint")}
    />
  );
}
