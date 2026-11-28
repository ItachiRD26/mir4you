"use client";

import { useTranslations } from "next-intl";
import RichCategorySearch from "@/app/RichCategorySearch";

// Invocaciones y Otros: tickets de invocacion, cajas y el resto de objetos sueltos
// (categorias "summons"/"boxes"/"other", la vieja "Sundry" pre-consolidacion) -- antes
// una pestaña de familia dentro de Inventario, ahora pagina propia (ver
// materiales-fabricacion).
export default function BuscarInvocacionesPage() {
  const t = useTranslations("BuscarInvocaciones");
  return (
    <RichCategorySearch
      categories={["summons", "boxes", "other"]}
      jobCategory="sundry"
      defaultItemFilters={[]}
      itemsSectionTitle={t("itemsSectionTitle")}
      itemsSectionHint={t("itemsSectionHint")}
    />
  );
}
