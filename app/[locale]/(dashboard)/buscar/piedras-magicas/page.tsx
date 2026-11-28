"use client";

import { useTranslations } from "next-intl";
import RichCategorySearch from "@/app/RichCategorySearch";

// Piedras Magicas: Magic Stone (por tipo) y Mystical Piece (categoria "magic-stones"
// sola) -- antes una pestaña de familia dentro de Inventario, ahora pagina propia (ver
// materiales-fabricacion).
export default function BuscarPiedrasMagicasPage() {
  const t = useTranslations("BuscarPiedrasMagicas");
  return (
    <RichCategorySearch
      categories={["magic-stones"]}
      jobCategory="magic-stones"
      defaultItemFilters={[]}
      itemsSectionTitle={t("itemsSectionTitle")}
      itemsSectionHint={t("itemsSectionHint")}
    />
  );
}
