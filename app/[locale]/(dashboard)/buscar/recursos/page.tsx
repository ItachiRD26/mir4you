"use client";

import { useTranslations } from "next-intl";
import RichCategorySearch from "@/app/RichCategorySearch";

// Recursos: antes vivia colapsado en "+ Mas filtros" de cada pagina de items (Cobre,
// Energia, Darksteel, Speed-ups, Dragon Jade, Ancient Coins, Dragonsteel) -- pedido
// explicito del dueño, nov 2026: "quita el more filtre donde sale recursos y vuelve
// recursos una seccion independiente tambien". Sin categories (no tiene picker de
// items), showResourceFilter lo activa siempre -- ver RichCategorySearch.tsx.
export default function BuscarRecursosPage() {
  const t = useTranslations("BuscarRecursos");
  return (
    <RichCategorySearch
      categories={[]}
      jobCategory="resources"
      defaultItemFilters={[]}
      showResourceFilter
      resourceSectionTitle={t("sectionTitle")}
      resourceSectionHint={t("sectionHint")}
    />
  );
}
