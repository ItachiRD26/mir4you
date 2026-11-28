import { getLocale, getTranslations } from "next-intl/server";
import { isSubscriptionActive } from "@/lib/access";
import { getCurrentUser } from "@/lib/firebase/session";
import { usersCol, type UserDoc } from "@/lib/firebase/collections";
import { redirect } from "@/i18n/navigation";
import DashboardShell from "@/app/DashboardShell";
import Logo from "@/app/Logo";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const locale = await getLocale();
  if (!user) {
    redirect({ href: "/login", locale });
    return null;
  }

  const userDoc = (await usersCol.doc(user.uid).get()).data() as UserDoc | undefined;
  const isSubscribed = isSubscriptionActive(userDoc);
  const t = await getTranslations("DashboardLayout");

  const navLabels = {
    dashboard: t("nav.dashboard"),
    materialesFabricacion: t("nav.materialesFabricacion"),
    materialesCrecimiento: t("nav.materialesCrecimiento"),
    equipamiento: t("nav.equipamiento"),
    piedrasMagicas: t("nav.piedrasMagicas"),
    invocaciones: t("nav.invocaciones"),
    recursos: t("nav.recursos"),
    pvp: t("nav.pvp"),
    mineros: t("nav.mineros"),
    legendarios: t("nav.legendarios"),
    analizar: t("nav.analizar"),
    favoritos: t("nav.favoritos"),
    alertas: t("nav.alertas"),
  };
  const groupLabels = { market: t("nav.groupMarket"), account: t("nav.groupAccount") };

  return (
    <DashboardShell
      navLabels={navLabels}
      groupLabels={groupLabels}
      subscribed={isSubscribed}
      subscribedLabel={t("subscribed")}
      notSubscribedLabel={t("notSubscribed")}
      openMenuLabel={t("openMenu")}
      closeMenuLabel={t("closeMenu")}
      logo={<Logo />}
      name={userDoc?.name ?? ""}
      email={userDoc?.email ?? user.email ?? ""}
      avatarId={userDoc?.avatarId ?? null}
    >
      {children}
    </DashboardShell>
  );
}
