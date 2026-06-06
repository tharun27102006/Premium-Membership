"use client";

import { useEffect, useMemo, useState } from "react";
import { formatMinutes, getPlan, plans, type PlanKey } from "@/lib/plans";
import { buildInvoice, type UpgradeInvoice } from "@/lib/invoice";

type ToastState =
  | { kind: "success"; title: string; message: string }
  | { kind: "error"; title: string; message: string }
  | null;

const minutesToSeconds = (minutes: number | null) => (minutes === null ? null : minutes * 60);

export default function HomePage() {
  const [currentPlan, setCurrentPlan] = useState<PlanKey>("free");
  const [selectedPlan, setSelectedPlan] = useState<PlanKey>("silver");
  const [showModal, setShowModal] = useState(false);
  const [isWatching, setIsWatching] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [toast, setToast] = useState<ToastState>(null);
  const [invoice, setInvoice] = useState<UpgradeInvoice>(() => buildInvoice("free", "member@premium.example"));
  const [email, setEmail] = useState("member@premium.example");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [overlayHint, setOverlayHint] = useState("Upgrade now to unlock longer sessions.");

  const current = useMemo(() => getPlan(currentPlan), [currentPlan]);
  const selected = useMemo(() => getPlan(selectedPlan), [selectedPlan]);
  const limitSeconds = minutesToSeconds(current.watchLimitMinutes);
  const usagePercent = limitSeconds ? Math.min((elapsedSeconds / limitSeconds) * 100, 100) : 100;
  const remainingSeconds = limitSeconds === null ? null : Math.max(limitSeconds - elapsedSeconds, 0);
  const locked = limitSeconds !== null && elapsedSeconds >= limitSeconds;

  useEffect(() => {
    if (!isWatching || locked) {
      return;
    }

    const timer = window.setInterval(() => {
      setElapsedSeconds((previous) => {
        if (limitSeconds !== null && previous >= limitSeconds) {
          return previous;
        }

        return previous + 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isWatching, locked, limitSeconds]);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (locked) {
      setIsWatching(false);
      setOverlayHint("Your current plan cap has been reached. Choose an upgrade to continue.");
    }
  }, [locked]);

  const openUpgrade = (planKey?: PlanKey) => {
    if (planKey) {
      setSelectedPlan(planKey);
    }
    setShowModal(true);
  };

  const resetWatch = () => {
    setElapsedSeconds(0);
    setIsWatching(false);
    setOverlayHint("Session reset. Start watching again or upgrade for more time.");
  };

  const purchaseUpgrade = async () => {
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: selectedPlan, email })
      });

      const result = (await response.json()) as
        | { success: true; deliveryMode: "resend" | "mock"; invoice: UpgradeInvoice }
        | { error: string };

      if (!response.ok || !("success" in result)) {
        throw new Error("error" in result ? result.error : "Upgrade failed.");
      }

      setCurrentPlan(selectedPlan);
      setInvoice(result.invoice);
      setElapsedSeconds(0);
      setIsWatching(false);
      setShowModal(false);
      setToast({
        kind: "success",
        title: "Payment confirmed",
        message:
          result.deliveryMode === "resend"
            ? `Invoice ${result.invoice.invoiceId} was emailed to ${email}.`
            : `Invoice ${result.invoice.invoiceId} was generated and queued for delivery.`
      });
      setOverlayHint(`Upgraded to ${result.invoice.plan.name}. Your session cap has been refreshed.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Upgrade failed.";
      setToast({ kind: "error", title: "Upgrade unavailable", message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="app-shell">
      <div className="page">
        <header className="topbar">
          <div className="brand">
            <div className="brand-mark">◆</div>
            <div>
              <h1>Premium Membership</h1>
              <p>Glassmorphism upgrade flow for video access tiers</p>
            </div>
          </div>
          <div className="status-pill">
            <span>Current plan</span>
            <strong>{current.name}</strong>
            <span>•</span>
            <span>{formatMinutes(current.watchLimitMinutes)}</span>
          </div>
        </header>

        <section className="hero">
          <div className="hero-copy">
            <span className="kicker">Upgrade ladder</span>
            <h2>Offer clear value jumps from Free to Gold.</h2>
            <p>
              Set a premium membership ceiling that is easy to understand, visually rich,
              and ready for transactional confirmation emails after payment.
            </p>

            <div className="actions">
              <button className="cta" onClick={() => openUpgrade()}>
                Upgrade membership
              </button>
              <button className="secondary" onClick={() => openUpgrade("gold")}>
                View Gold offer
              </button>
            </div>
          </div>

          <div className="hero-panel">
            <div className="panel-header">
              <div>
                <h3 style={{ margin: 0, fontFamily: "var(--font-display)" }}>Video watch center</h3>
                <p className="small">Real-time timer, session cap, and premium unlock path.</p>
              </div>
              <span className="chip">{locked ? "Locked" : isWatching ? "Playing" : "Paused"}</span>
            </div>

            <div className="watch-card">
              <div className="watch-stage">
                <div className="screen">
                  <div className="screen-core">
                    <div className="play-orb">▶</div>
                    <div>
                      <strong style={{ fontSize: "1.15rem" }}>Premium video session</strong>
                      <div className="watch-caption">{overlayHint}</div>
                    </div>
                  </div>
                </div>

                <div className="timer-row">
                  <div>
                    <div className="small">Watch progress</div>
                    <div className="timer-value">
                      {elapsedSeconds}s{limitSeconds ? ` / ${limitSeconds}s` : " / unlimited"}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="small">Remaining</div>
                    <div className="timer-value">{remainingSeconds === null ? "Unlimited" : `${remainingSeconds}s`}</div>
                  </div>
                </div>

                <div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${usagePercent}%` }} />
                  </div>
                </div>

                <div className="actions" style={{ marginTop: 0 }}>
                  <button className="cta" onClick={() => setIsWatching((value) => !value)} disabled={locked}>
                    {isWatching ? "Pause playback" : locked ? "Upgrade to continue" : "Play demo"}
                  </button>
                  <button className="secondary" onClick={resetWatch}>
                    Reset session
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid">
          <div className="section-card">
            <h3>Feature-based selling</h3>
            <p>Position each tier around benefits, not only price.</p>
            <div className="feature-list">
              {current.features.map((feature) => (
                <div className="feature-row" key={feature}>
                  <strong>{feature}</strong>
                  <span>Included in {current.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="section-card">
            <h3>Plan at a glance</h3>
            <p>Users can compare the watch-time ladder before they buy.</p>
            <div className="feature-list">
              {plans.map((plan) => (
                <div className="feature-row" key={plan.key}>
                  <strong>{plan.name}</strong>
                  <span>
                    INR {plan.price} • {formatMinutes(plan.watchLimitMinutes)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="price-grid" style={{ marginTop: 24 }}>
          {plans.map((plan) => (
            <article className={`price-card ${plan.key} ${selectedPlan === plan.key ? "active" : ""}`} key={plan.key}>
              {plan.badge ? <span className="badge">{plan.badge}</span> : null}
              <h4>{plan.name}</h4>
              <p className="price">INR {plan.price}</p>
              <div className="plan-line">
                <span>Watch time</span>
                <strong>{formatMinutes(plan.watchLimitMinutes)}</strong>
              </div>
              {plan.features.map((feature) => (
                <div className="plan-line" key={feature}>
                  <span>{feature}</span>
                </div>
              ))}
              <button className="secondary card-cta" onClick={() => openUpgrade(plan.key)}>
                {currentPlan === plan.key ? "Current plan" : "Select plan"}
              </button>
            </article>
          ))}
        </section>

        <section className="invoice-card" style={{ marginTop: 24 }}>
          <div className="panel-header">
            <div>
              <h3>Payment success and invoice delivery</h3>
              <p className="invoice-note">
                A successful payment generates an invoice payload and triggers the email delivery flow.
              </p>
            </div>
            <span className="chip status-success">Email-ready</span>
          </div>
          <div className="invoice-grid">
            <div className="invoice-row">
              <span className="small">Customer email</span>
              <strong>{email}</strong>
            </div>
            <div className="invoice-row">
              <span className="small">Invoice status</span>
              <strong>{invoice ? invoice.invoiceId : "Waiting for first upgrade"}</strong>
            </div>
            <div className="invoice-row">
              <span className="small">Delivery target</span>
              <strong>{process.env.NEXT_PUBLIC_INVOICE_PROVIDER ?? "Resend-compatible API"}</strong>
            </div>
            <div className="invoice-row">
              <span className="small">Upgrade confirmation</span>
              <strong>{current.name} plan active</strong>
            </div>
          </div>
        </section>
      </div>

      {showModal ? (
        <div className="overlay" role="presentation" onClick={() => setShowModal(false)}>
          <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="upgrade-title" onClick={(event) => event.stopPropagation()}>
            <div className="modal-top">
              <div>
                <span className="kicker">Subscription upgrade modal</span>
                <h2 id="upgrade-title">Move up the ladder with a premium glass card.</h2>
                <p>
                  Compare your current Free plan with the selected plan, then complete payment to unlock the next watch-time tier.
                </p>
              </div>
              <button className="close" onClick={() => setShowModal(false)} aria-label="Close upgrade modal">
                ✕
              </button>
            </div>

            <div className="comparison">
              <div className="compare-col">
                <h4>Current plan</h4>
                <div className="compare-plan">
                  <strong>{current.name}</strong>
                  <span>INR {current.price}</span>
                  <span>{formatMinutes(current.watchLimitMinutes)} watch time</span>
                </div>
                <div className="compare-list">
                  {current.features.map((feature) => (
                    <div className="compare-item" key={feature}>
                      {feature}
                    </div>
                  ))}
                </div>
              </div>

              <div className="compare-col" style={{ borderColor: "rgba(139, 92, 246, 0.35)" }}>
                <h4>Upgrade plan</h4>
                <div className="compare-plan">
                  <strong>{selected.name}</strong>
                  <span>INR {selected.price}</span>
                  <span>{formatMinutes(selected.watchLimitMinutes)} watch time</span>
                </div>
                <div className="compare-list">
                  {selected.features.map((feature) => (
                    <div className="compare-item" key={feature}>
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal-actions">
              {plans.map((plan) => (
                <button key={plan.key} className={selectedPlan === plan.key ? "pay" : "ghost"} onClick={() => setSelectedPlan(plan.key)}>
                  {plan.name} - INR {plan.price}
                </button>
              ))}
            </div>

            <div className="grid" style={{ marginTop: 18 }}>
              <div className="section-card" style={{ background: "rgba(255,255,255,0.05)" }}>
                <h3>Invoice and payment details</h3>
                <p>We use the same invoice payload for the payment success screen and the email confirmation.</p>
                <div className="feature-list">
                  <div className="feature-row">
                    <strong>{selected.name} plan</strong>
                    <span>INR {selected.price}</span>
                  </div>
                  <div className="feature-row">
                    <strong>{formatMinutes(selected.watchLimitMinutes)} access</strong>
                    <span>Watch-time cap update</span>
                  </div>
                  <div className="feature-row">
                    <strong>Invoice email</strong>
                    <span>Sent after successful payment</span>
                  </div>
                </div>
              </div>

              <div className="section-card" style={{ background: "rgba(255,255,255,0.05)" }}>
                <h3>Delivery email</h3>
                <p>Use a valid recipient so the server route can deliver the invoice through Resend or a configured provider.</p>
                <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
                  <label className="small" htmlFor="invoice-email">
                    Invoice recipient
                  </label>
                  <input
                    id="invoice-email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    style={{
                      width: "100%",
                      padding: "14px 16px",
                      borderRadius: 16,
                      border: "1px solid rgba(255,255,255,0.12)",
                      background: "rgba(255,255,255,0.06)",
                      color: "var(--text)"
                    }}
                    placeholder="member@example.com"
                  />
                </div>
              </div>
            </div>

            <div className="modal-actions" style={{ justifyContent: "space-between" }}>
              <button className="secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button className="pay" onClick={purchaseUpgrade} disabled={isSubmitting}>
                {isSubmitting ? "Processing payment..." : `Pay INR ${selected.price} and upgrade`}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className={`toast ${toast.kind}`} role="status" aria-live="polite">
          <strong>{toast.title}</strong>
          <span>{toast.message}</span>
        </div>
      ) : null}
    </main>
  );
}
