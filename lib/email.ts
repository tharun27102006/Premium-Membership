import type { UpgradeInvoice } from "./invoice";

function formatMinutes(minutes: number | null): string {
  if (minutes === null) {
    return "Unlimited";
  }

  return `${minutes} minute${minutes === 1 ? "" : "s"}`;
}

export async function sendInvoiceEmail(invoice: UpgradeInvoice) {
  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.INVOICE_FROM_EMAIL ?? "Premium Membership <billing@premium-membership.app>";

  const plan = invoice.plan;
  const subject = `Invoice ${invoice.invoiceId} for ${plan.name} Plan`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;background:#0b1020;color:#e5eefc;padding:24px;border-radius:20px">
      <h1 style="margin:0 0 12px;font-size:24px">Payment confirmed</h1>
      <p style="margin:0 0 16px;opacity:.9">Your upgrade has been processed and your invoice is attached below.</p>
      <div style="background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:16px">
        <p style="margin:0 0 8px"><strong>Plan:</strong> ${plan.name}</p>
        <p style="margin:0 0 8px"><strong>Price:</strong> ₹${invoice.amount}</p>
        <p style="margin:0 0 8px"><strong>Watch time:</strong> ${formatMinutes(invoice.plan.watchLimitMinutes)}</p>
        <p style="margin:0 0 8px"><strong>Invoice:</strong> ${invoice.invoiceId}</p>
        <p style="margin:0"><strong>Recipient:</strong> ${invoice.email}</p>
      </div>
    </div>
  `;

  if (!resendApiKey) {
    return {
      delivered: false,
      provider: "mock",
      subject,
      message: "RESEND_API_KEY is not configured. Invoice email was prepared but not delivered."
    };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [invoice.email],
      subject,
      html,
      text: `Invoice ${invoice.invoiceId} for ${plan.name} has been issued for ${invoice.email}.`
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Failed to send invoice email: ${errorBody}`);
  }

  const result = (await response.json()) as { id?: string };

  return {
    delivered: true,
    provider: "resend",
    subject,
    messageId: result.id
  };
}
