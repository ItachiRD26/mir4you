"use server";

import { redirect } from "next/navigation";
import { usersCol, type UserDoc } from "@/lib/firebase/collections";
import { getCurrentUser } from "@/lib/firebase/session";
import { createInvoice } from "@/lib/nowpayments";
import { priceForPlan, type PlanKey } from "@/lib/pricing";
import { localeUrl } from "@/lib/siteUrl";
import { routing } from "@/i18n/routing";

export async function subscribeAction(formData: FormData): Promise<void> {
  const plan = String(formData.get("plan")) as PlanKey;
  const locale = String(formData.get("locale") || routing.defaultLocale);

  const user = await getCurrentUser();
  if (!user) redirect(localeUrl("/login", locale, routing.defaultLocale));

  const userSnap = await usersCol.doc(user.uid).get();
  const userDoc = userSnap.data() as UserDoc | undefined;
  const discountApplied = !!userDoc?.referredByUid && !userDoc?.firstPaymentDiscountUsed;
  const amountUsd = priceForPlan(plan, discountApplied);

  const cuentaUrl = localeUrl("/cuenta", locale, routing.defaultLocale);
  const { invoiceUrl } = await createInvoice({
    amountUsd,
    orderId: `${user.uid}:${plan}:${Date.now()}`,
    orderDescription: `MIR4Hunter -- plan ${plan}`,
    successUrl: cuentaUrl,
    cancelUrl: cuentaUrl,
  });

  redirect(invoiceUrl);
}
