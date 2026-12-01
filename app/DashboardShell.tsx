"use client";

import { useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import ThemeToggle from "@/app/ThemeToggle";
import ProfileMenu from "@/app/ProfileMenu";
import {
  AlertsIcon,
  AnalyzeIcon,
  DashboardIcon,
  EquipmentNavIcon,
  FabricationNavIcon,
  FavoritesIcon,
  GrowthNavIcon,
  MagicStonesNavIcon,
  MinersIcon,
  PvpIcon,
  ResourcesNavIcon,
  SundryNavIcon,
} from "@/app/CategoryIcons";
import { CloseIcon, HamburgerIcon } from "@/app/shared";
import { SubscriptionProvider } from "@/app/SubscriptionContext";

// Las 5 familias que antes eran pestañas DENTRO de una sola pagina "Inventario" ahora
// son items de nav propios (pedido explicito del dueño, nov 2026: "porque no mejor les
// hacemos sus propias secciones... mas libertad creativa para cada seccion") -- revierte
// la consolidacion anterior ("quita todos los sets, dejalos dentro de Inventario") a
// proposito: el dueño vio el resultado consolidado y prefirio volver a separarlas.
// Legendarios se mantuvo aparte desde siempre por su filtro propio de stats de crafteo,
// que no es una categoria de items como las demas.
type NavKey =
  | "dashboard"
  | "materialesFabricacion"
  | "materialesCrecimiento"
  | "equipamiento"
  | "piedrasMagicas"
  | "invocaciones"
  | "recursos"
  | "pvp"
  | "mineros"
  | "analizar"
  | "favoritos"
  | "alertas";
type NavGroup = "top" | "market" | "account";

// Dos grupos con rotulo ("Mercado" / "Cuenta") en vez de una sola lista plana del mismo
// peso -- antes el sidebar era indistinguible de un admin panel generico (feedback del
// dueño, nov 2026: "el frontend y ui es una mierda"). "dashboard" queda solo arriba, sin
// grupo, porque es el unico destino que no es ni un picker de mercado ni una pantalla de
// cuenta.
const NAV_ITEMS: { key: NavKey; href: string; Icon: React.ComponentType<{ className?: string }>; group: NavGroup }[] = [
  { key: "dashboard", href: "/dashboard", Icon: DashboardIcon, group: "top" },
  { key: "materialesFabricacion", href: "/buscar/materiales-fabricacion", Icon: FabricationNavIcon, group: "market" },
  { key: "materialesCrecimiento", href: "/buscar/materiales-crecimiento", Icon: GrowthNavIcon, group: "market" },
  { key: "equipamiento", href: "/buscar/equipamiento", Icon: EquipmentNavIcon, group: "market" },
  { key: "piedrasMagicas", href: "/buscar/piedras-magicas", Icon: MagicStonesNavIcon, group: "market" },
  { key: "invocaciones", href: "/buscar/invocaciones", Icon: SundryNavIcon, group: "market" },
  { key: "recursos", href: "/buscar/recursos", Icon: ResourcesNavIcon, group: "market" },
  { key: "pvp", href: "/buscar/pvp", Icon: PvpIcon, group: "market" },
  { key: "mineros", href: "/buscar/mineros", Icon: MinersIcon, group: "market" },
  { key: "analizar", href: "/analizar", Icon: AnalyzeIcon, group: "account" },
  { key: "favoritos", href: "/favoritos", Icon: FavoritesIcon, group: "account" },
  { key: "alertas", href: "/alertas", Icon: AlertsIcon, group: "account" },
];

function NavGroupLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-1.5 mt-5 px-2.5 text-[10px] font-semibold uppercase tracking-widest text-text-dim/70">{children}</p>;
}

// Indicador de item activo: un sello achaflanado (mismo lenguaje que MarketStrip/
// PrimaryFilterFrame) en vez de la barrita de 2px de antes -- el icono vive DENTRO del
// sello cuando esta activo, como un glifo tallado, no al lado de una linea de color.
function NavLinks({
  pathname,
  navLabels,
  groupLabels,
  onNavigate,
}: {
  pathname: string;
  navLabels: Record<NavKey, string>;
  groupLabels: { market: string; account: string };
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col">
      {NAV_ITEMS.map(({ key, href, Icon, group }, index) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        const previousGroup = index > 0 ? NAV_ITEMS[index - 1].group : null;
        const showLabel = group !== previousGroup && group !== "top";
        return (
          <div key={href}>
            {showLabel && <NavGroupLabel>{group === "market" ? groupLabels.market : groupLabels.account}</NavGroupLabel>}
            <Link
              href={href}
              onClick={onNavigate}
              className={`group flex items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium transition ${
                active ? "text-text" : "text-text-dim hover:bg-surface-hover hover:text-text"
              }`}
            >
              <span
                className={`panel-angular-sm flex h-7.5 w-7.5 shrink-0 items-center justify-center border transition ${
                  active
                    ? "glow-drop-accent border-accent/70 bg-accent"
                    : "border-line bg-bg group-hover:border-accent/50"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? "text-accent-ink" : "text-text-dim group-hover:text-accent"}`} />
              </span>
              <span className="truncate">{navLabels[key]}</span>
            </Link>
          </div>
        );
      })}
    </nav>
  );
}

export default function DashboardShell({
  navLabels,
  groupLabels,
  subscribed,
  subscribedLabel,
  notSubscribedLabel,
  openMenuLabel,
  closeMenuLabel,
  name,
  email,
  logo,
  children,
}: {
  navLabels: Record<NavKey, string>;
  groupLabels: { market: string; account: string };
  subscribed: boolean;
  subscribedLabel: string;
  notSubscribedLabel: string;
  openMenuLabel: string;
  closeMenuLabel: string;
  name: string;
  email: string;
  logo: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const subscriptionBadge = (
    <div className="mt-auto border-t border-line pt-4">
      <span
        className={`flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
          subscribed ? "border-positive bg-positive-soft text-positive" : "border-line bg-bg text-text-dim"
        }`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${subscribed ? "bg-positive status-dot--active" : "bg-text-dim"}`} />
        {subscribed ? subscribedLabel : notSubscribedLabel}
      </span>
    </div>
  );

  const sidebarBody = (onNavigate?: () => void) => (
    <>
      <div className="relative pb-5">
        <Link href="/dashboard" onClick={onNavigate}>
          {logo}
        </Link>
        <span className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-accent/50 via-line to-transparent" />
      </div>
      <NavLinks pathname={pathname} navLabels={navLabels} groupLabels={groupLabels} onNavigate={onNavigate} />
      {subscriptionBadge}
    </>
  );

  return (
    <div className="flex min-h-screen w-full bg-bg">
      <aside className="relative hidden w-64 shrink-0 flex-col overflow-hidden border-r border-line bg-surface px-4 py-6 lg:flex">
        <div aria-hidden className="scene-depth pointer-events-none absolute inset-0 -z-10 opacity-70" />
        {sidebarBody()}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-hidden border-r border-line bg-surface px-4 py-6">
            <div aria-hidden className="scene-depth pointer-events-none absolute inset-0 -z-10 opacity-70" />
            <div className="flex items-center justify-between">
              <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                {logo}
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={closeMenuLabel}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line text-text-dim transition hover:border-accent hover:text-accent"
              >
                <CloseIcon />
              </button>
            </div>
            <NavLinks
              pathname={pathname}
              navLabels={navLabels}
              groupLabels={groupLabels}
              onNavigate={() => setMobileOpen(false)}
            />
            {subscriptionBadge}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sin overflow-hidden -- lo tenia solo para contener la linea de gradiente
            decorativa de abajo (que de por si ya no se sale del header, no hacia
            falta), pero de paso recortaba el dropdown de ProfileMenu (absolute,
            top-full) contra el borde del header -- bug real, nov 2026: "el dropdown
            del perfil se oculta debajo de toda la website", reportado en todo el
            dashboard porque este header envuelve todas sus paginas. */}
        <header className="relative flex items-center gap-3 border-b border-line bg-surface px-4 py-3 sm:px-6">
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={openMenuLabel}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-text-dim transition hover:border-accent hover:text-accent lg:hidden"
          >
            <HamburgerIcon />
          </button>
          <div className="ml-auto flex shrink-0 items-center gap-3">
            {/* Selector de idioma sacado del dashboard a proposito (pedido del dueño, dic
                2026) -- se queda solo en el header de la landing, de ahi en adelante el
                idioma que tiene la cuenta es el que se capturo en el registro. */}
            <ThemeToggle />
            <ProfileMenu name={name} email={email} />
          </div>
        </header>
        <main className="min-w-0 flex-1">
          <SubscriptionProvider subscribed={subscribed}>{children}</SubscriptionProvider>
        </main>
      </div>
    </div>
  );
}
