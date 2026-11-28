"use client";

import { useTranslations } from "next-intl";
import RichCategorySearch from "@/app/RichCategorySearch";

// Equipamiento: armadura y accesorios (categoria "equipment" sola) -- antes una pestaña
// de familia dentro de Inventario, ahora pagina propia (ver materiales-fabricacion).
export default function BuscarEquipamientoPage() {
  const t = useTranslations("BuscarEquipamiento");
  return (
    <RichCategorySearch
      categories={["equipment"]}
      jobCategory="equipment"
      defaultItemFilters={[]}
      itemsSectionTitle={t("itemsSectionTitle")}
      itemsSectionHint={t("itemsSectionHint")}
    />
  );
}
