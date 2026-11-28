"use client";

import { createContext, useContext } from "react";

// Contexto minimo para que cualquier pagina de busqueda bajo (dashboard) sepa si el
// usuario tiene suscripcion activa SIN repetir en cada page.tsx el fetch a Firestore que
// ya hace DashboardLayout (Server Component) para armar el sidebar -- este Provider solo
// reexpone ese mismo booleano a los Client Components hijos (las paginas de busqueda).
const SubscriptionContext = createContext(false);

export function SubscriptionProvider({
  subscribed,
  children,
}: {
  subscribed: boolean;
  children: React.ReactNode;
}) {
  return <SubscriptionContext.Provider value={subscribed}>{children}</SubscriptionContext.Provider>;
}

export function useSubscribed(): boolean {
  return useContext(SubscriptionContext);
}
