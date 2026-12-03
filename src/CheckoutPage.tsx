import { lazy, Suspense, useRef, useState, type CSSProperties } from "react";

import ringPrice from "../shared/ring-price.json";

const RingViewer = lazy(() => import("./RingViewer"));
const finishes = [
  { name: "Rose Gold", code: "RG / 01", image: "/photos/ring-sequences/rose-gold-thumb.webp", reviewImage: "/photos/review-rose-gold.webp", swatch: "#ddcdb7", color: [0.94, 0.82, 0.66, 1] },
  { name: "Silver", code: "AG / 02", image: "/photos/stainless_steel.webp", reviewImage: "/photos/review-silver.webp", swatch: "#d3d5d5", color: [0.8, 0.82, 0.84, 1] },
];
const steps = ["Finish", "Package", "Review"];
const initialOrbit = "0deg 90deg 125%";

export default function CheckoutPage() {
  const [returned] = useState(() => new URLSearchParams(location.search));
  const restoredFinish = finishes.findIndex((option) => option.name === returned.get("finish"));
  const [finishIndex, setFinishIndex] = useState(Math.max(restoredFinish, 0));
  const [step, setStep] = useState(restoredFinish < 0 ? 0 : 2);
  const [chargingCase, setChargingCase] = useState(returned.get("case") === "1");
  const [warranty, setWarranty] = useState(returned.get("care") === "1");
  const [orbit, setOrbit] = useState(initialOrbit);
  const [cameraRevision, setCameraRevision] = useState(0);
  const [rotating, setRotating] = useState(false);
  const [view, setView] = useState<"3d" | "photo">("3d");
  const [showSpecs, setShowSpecs] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const finish = finishes[finishIndex];

  function goToStep(next: number) {
    if (checkoutLoading) return;
    setStep(next);
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }

  function resetView() {
    setOrbit(initialOrbit);
    setCameraRevision((value) => value + 1);
    setRotating(false);
    setView("3d");
  }

  async function startCheckout() {
    if (checkoutLoading) return;
    setCheckoutLoading(true);
    setCheckoutError("");
    try {
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ color: finish.name, chargingCase, warranty }),
      });
      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.includes("application/json")) throw new Error("Checkout is temporarily unavailable. Please try again shortly.");
      const result = await response.json() as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error || "Unable to start checkout. Please try again.");
      window.location.assign(result.url);
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : "Unable to start checkout. Please try again.");
      setCheckoutLoading(false);
    }
  }

  return (
    <main className="configurator" data-finish={finish.name}>
      <header className="config-header">
        <a className="config-back" href="/"><span aria-hidden="true">←</span> Back to SPUR</a>
        <a className="config-brand" href="/" aria-label="SPUR home">SPUR</a>
        <span className="config-header-label">THE RING STUDIO <span aria-hidden="true">/</span> 01</span>
      </header>

      <div className="config-workspace">
        <section className="config-stage" aria-label="SPUR ring preview">
          <div className="config-stage-title"><span>DESIGNED TO GO WITH YOU</span><h1>Make it<br /><em>yours.</em></h1></div>
          <div className="config-stage-product">
            {view === "photo" ? (
              <img key={finish.name} className="config-finish-photo" src={finish.image} alt={`${finish.name} SPUR ring finish photograph`} />
            ) : (
              <Suspense fallback={null}>
                <RingViewer color={finish.color} finish={finish.name} orbit={orbit} cameraRevision={cameraRevision} rotating={rotating} onInteract={() => setRotating(false)} />
              </Suspense>
            )}
          </div>
          <div className="config-stage-floor" aria-hidden="true" />
          <div className="config-stage-meta"><p>SPUR Ring <span>{finish.code}</span></p><span>{view === "3d" ? "Drag to rotate · Scroll to explore" : "Studio finish photograph"}</span></div>
          <div className="config-view-toolbar" aria-label="Preview controls">
            <div className="config-view-switch" role="group" aria-label="Preview type">
              <button type="button" aria-pressed={view === "3d"} onClick={() => setView("3d")}>3D</button>
              <button type="button" aria-pressed={view === "photo"} onClick={() => setView("photo")}>Photo</button>
            </div>
            {view === "3d" && <>
              <button type="button" onClick={resetView} aria-label="Reset product view" title="Reset view">↺</button>
              <button type="button" aria-pressed={rotating} onClick={() => setRotating((value) => !value)} aria-label={rotating ? "Pause ring rotation" : "Rotate ring automatically"}>{rotating ? "Ⅱ" : "▷"}</button>
              <button type="button" onClick={() => { setRotating(false); setOrbit("-51deg 122deg 120%"); setCameraRevision((value) => value + 1); }} aria-label="View ring from the front">Front</button>
            </>}
            <button type="button" className="config-detail-toggle" aria-expanded={showSpecs} aria-controls="ring-specifications" onClick={() => setShowSpecs((value) => !value)}>Product details <span aria-hidden="true">{showSpecs ? "−" : "+"}</span></button>
          </div>
          {showSpecs && (
            <div className="config-specs" id="ring-specifications">
              <h2>Small form. Clear thinking.</h2>
              <dl><div><dt>Capture</dt><dd>One-touch voice recording</dd></div><div><dt>Battery</dt><dd>Up to 8 hours of recording</dd></div><div><dt>Protection</dt><dd>IP65 water and dust resistance</dd></div><div><dt>Companion app</dt><dd>Transcription & AI summaries</dd></div></dl>
              <button type="button" onClick={() => setShowSpecs(false)}>Close details ×</button>
            </div>
          )}
        </section>

        <section className="config-panel" aria-label="Configure your SPUR ring">
          <nav className="config-steps" aria-label="Configuration steps">
            {steps.map((label, index) => <button type="button" key={label} aria-current={step === index ? "step" : undefined} onClick={() => goToStep(index)} disabled={checkoutLoading}><span>{index < step ? "✓" : `0${index + 1}`}</span>{label}</button>)}
          </nav>
          <div className="config-panel-content">
            <p className="config-kicker">YOUR SPUR, YOUR WAY</p>
            <h2 ref={heading} tabIndex={-1}>{step === 0 ? "A finish that feels like you." : step === 1 ? "Complete your setup." : "Consider it yours."}</h2>
            <p className="config-panel-intro">{step === 0 ? "Choose your ring in Rose Gold or Silver." : step === 1 ? "Tell us what you’d like alongside your ring." : "Every detail, just as you chose it. Review your ring before continuing to secure payment."}</p>

            {step === 0 && <>
              <div className="config-selection-heading"><span>SELECT FINISH</span><span>0{finishIndex + 1} / 0{finishes.length}</span></div>
              <div className="config-finishes" role="group" aria-label="Ring finish">
                {finishes.map((option, index) => <button type="button" key={option.name} aria-pressed={index === finishIndex} aria-label={option.name} onClick={() => setFinishIndex(index)} style={{ "--finish-color": option.swatch } as CSSProperties}><span className="config-swatch" /><span className="finish-label">{option.name}</span></button>)}
              </div>
              <div className="config-selected-finish" aria-live="polite"><div><strong>{finish.name}</strong><span>{finish.code}</span></div><span className="config-check" aria-hidden="true">✓</span></div>
            </>}

            {step === 1 && <div className="config-packages">
              <div className="config-included"><span aria-hidden="true">✓</span><div><strong>SPUR Ring</strong><p>{finish.name} finish · ${ringPrice.usd} USD</p></div><span>Selected</span></div>
              <label className="config-option">
                <input type="checkbox" checked={chargingCase} onChange={(event) => setChargingCase(event.target.checked)} />
                <img className="config-case-cutout" src="/photos/charging-case.webp" alt="" />
                <span className="config-option-copy"><strong>Mobile charging case</strong><small>Request a case with your order</small></span>
                <span className="config-option-switch" aria-hidden="true" />
              </label>
              <label className="config-option">
                <input type="checkbox" checked={warranty} onChange={(event) => setWarranty(event.target.checked)} />
                <svg className="config-care-icon" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                  <path d="M40 8c9 7 18 10 26 11v20c0 16-11 27-26 34-15-7-26-18-26-34V19c8-1 17-4 26-11Z" stroke="currentColor" strokeWidth="2.5" />
                  <path d="m28 40 8 8 17-19" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="config-option-copy"><strong>Extended care</strong><small>Enquire about 5-year cover</small></span>
                <span className="config-option-switch" aria-hidden="true" />
              </label>
              <p className="config-option-note">Optional requests are saved with your order. Availability and any additional cost are confirmed separately; they are not charged at checkout.</p>
            </div>}

            {step === 2 && <div className="config-review">
              <div className="config-review-product"><img src={finish.reviewImage} alt={`${finish.name} SPUR ring`} /><div><span>YOUR CONFIGURATION</span><h3>SPUR Ring</h3><p>{finish.name}</p><button type="button" onClick={() => goToStep(0)}>Edit finish ↗</button></div></div>
              <dl><div><dt>SPUR Ring</dt><dd>${ringPrice.usd.toFixed(2)} USD</dd></div><div><dt>Finish</dt><dd>{finish.name}</dd></div>{chargingCase && <div><dt>Charging case</dt><dd>Requested</dd></div>}{warranty && <div><dt>Extended care</dt><dd>Enquiry requested</dd></div>}<div><dt>Payment</dt><dd>Secure checkout with Stripe</dd></div></dl>
              {(chargingCase || warranty) && <p className="config-option-note">Your optional requests are not included in the ring price. We’ll confirm availability and any additional cost separately.</p>}
              <div className="config-delivery"><span aria-hidden="true">↗</span><p>Enter your contact and billing details securely in the next step.</p></div>
            </div>}
          </div>

          <div className="config-panel-footer">
            {checkoutError && <p className="config-payment-error" role="alert">{checkoutError}</p>}
            <div className="config-price"><div><span>SPUR RING</span><strong>${ringPrice.usd} <small>USD</small></strong></div><span>{step === 2 ? "Ring subtotal" : finish.name}</span></div>
            <div className="config-actions">{step > 0 && <button type="button" className="config-previous" onClick={() => goToStep(step - 1)} disabled={checkoutLoading} aria-label="Previous configuration step">←</button>}<button className="config-continue" type="button" disabled={checkoutLoading} onClick={step === 2 ? startCheckout : () => goToStep(step + 1)}>{checkoutLoading ? "Connecting to checkout…" : step === 2 ? "Continue to checkout" : step === 0 ? "Continue to package" : "Review your ring"}<span aria-hidden="true">↗</span></button></div>
            <p className="config-secure"><span aria-hidden="true">⌑</span> {step === 2 ? "Secure payment powered by Stripe" : "Your next great idea starts here."}</p>
          </div>
        </section>
      </div>
      <footer className="config-bottom"><span>ENGINEERED FOR EVERYDAY INSPIRATION.</span><nav aria-label="Legal"><a href="https://hispurring.com/privacy">Privacy</a><a href="https://hispurring.com/terms">Terms</a></nav></footer>
    </main>
  );
}
