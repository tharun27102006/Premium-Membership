import { NextResponse } from "next/server";
import { buildInvoice, buildInvoiceEmail } from "@/lib/invoice";
import type { PlanKey } from "@/lib/plans";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      plan: PlanKey;
      email: string;
    };

    if (!body?.plan) {
      return NextResponse.json({ error: "Plan is required." }, { status: 400 });
    }

    if (!body.email || !body.email.includes("@")) {
      return NextResponse.json({ error: "A valid email is required for invoice delivery." }, { status: 400 });
    }

    const invoice = buildInvoice(body.plan, body.email);
    const emailPayload = buildInvoiceEmail(invoice);

    const resendApiKey = process.env.RESEND_API_KEY;
    const fromAddress = process.env.INVOICE_FROM_EMAIL ?? "Premium Membership <billing@premium-membership.local>";

    let deliveryMode: "resend" | "mock" = "mock";

    if (resendApiKey) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [body.email],
          subject: emailPayload.subject,
          text: emailPayload.text,
          html: emailPayload.html
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        return NextResponse.json(
          { error: `Payment completed, but invoice email failed: ${errorText}` },
          { status: 502 }
        );
      }

      deliveryMode = "resend";
    } else {
      console.info("Invoice email payload", {
        from: fromAddress,
        to: body.email,
        subject: emailPayload.subject,
        text: emailPayload.text
      });
    }

    return NextResponse.json({
      success: true,
      deliveryMode,
      invoice
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upgrade could not be completed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
