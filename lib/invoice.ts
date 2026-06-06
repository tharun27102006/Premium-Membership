import { getPlan, type PlanKey } from "./plans";

export type UpgradeInvoice = {
  invoiceId: string;
  amount: number;
  currency: "INR";
  plan: ReturnType<typeof getPlan>;
  email: string;
  issuedAt: string;
  watchLimitLabel: string;
};

export function buildInvoice(planKey: PlanKey, email: string): UpgradeInvoice {
  const plan = getPlan(planKey);
  const invoiceId = `INV-${Date.now().toString(36).toUpperCase()}`;

  return {
    invoiceId,
    amount: plan.price,
    currency: "INR",
    plan,
    email,
    issuedAt: new Date().toISOString(),
    watchLimitLabel: plan.watchLimitMinutes === null ? "Unlimited" : `${plan.watchLimitMinutes} minutes`
  };
}

export function buildInvoiceEmail(invoice: UpgradeInvoice) {
  const subject = `Payment confirmed: ${invoice.plan.name} plan`;
  const text = [
    `Invoice: ${invoice.invoiceId}`,
    `Plan: ${invoice.plan.name}`,
    `Amount: INR ${invoice.amount}`,
    `Watch limit: ${invoice.watchLimitLabel}`,
    `Confirmed at: ${invoice.issuedAt}`
  ].join("\n");

  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;background:#08111f;color:#eff4ff;padding:24px;border-radius:20px">
      <h2 style="margin:0 0 12px">Your upgrade is confirmed</h2>
      <p style="margin:0 0 16px;color:#c8d2ea">Thank you for upgrading to the <strong>${invoice.plan.name}</strong> plan.</p>
      <div style="background:rgba(255,255,255,0.06);padding:16px;border-radius:16px;border:1px solid rgba(255,255,255,0.12)">
        <p style="margin:0 0 8px"><strong>Invoice:</strong> ${invoice.invoiceId}</p>
        <p style="margin:0 0 8px"><strong>Amount:</strong> INR ${invoice.amount}</p>
        <p style="margin:0 0 8px"><strong>Watch time:</strong> ${invoice.watchLimitLabel}</p>
        <p style="margin:0"><strong>Plan details:</strong> ${invoice.plan.features.join(", ")}</p>
      </div>
    </div>
  `;

  return { subject, text, html };
}
