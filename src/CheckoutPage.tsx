import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from "react";

import ringPrice from "../shared/ring-price.json";
import { alternate, home, locale, t } from "./checkoutLocale";

const RingViewer = lazy(() => import("./RingViewer"));
// Keep Stripe, model materials, CSS selectors and cancellation URLs on the same finish IDs.
const finishes = [
  { name: "Rose Gold", label: t("Rose Gold", "玫瑰金"), code: "RG / 01", image: "/photos/ring-sequences/rose-gold-thumb.webp", reviewImage: "/photos/review-rose-gold.webp", swatch: "#ddcdb7", color: [0.94, 0.82, 0.66, 1] },
  { name: "Silver", label: t("Silver", "银色"), code: "AG / 02", image: "/photos/stainless_steel.webp", reviewImage: "/photos/review-silver.webp", swatch: "#d3d5d5", color: [0.8, 0.82, 0.84, 1] },
];
const steps = [
  {
    id: "finish", label: t("Finish", "颜色"),
    title: t("Choose your finish", "挑选喜欢的颜色"),
    intro: t("Preview your ring in Rose Gold or Silver.", "玫瑰金和银色，两款可选。"),
    action: t("Continue to package", "选择配件与服务"),
  },
  {
    id: "package", label: t("Package", "选配"),
    title: t("Complete your setup", "选择配件与服务"),
    action: t("Review your ring", "核对订单"),
  },
  {
    id: "review", label: t("Review", "确认"),
    title: t("Review your order", "确认订单"),
    action: t("Continue to checkout", "前往付款"),
  },
];
const methods = [
  { id: "auto", label: t("Card or other methods", "银行卡或其他方式") },
  { id: "alipay", label: t("Alipay", "支付宝") },
  { id: "wechat_pay", label: t("WeChat Pay", "微信支付") },
] as const;
type PaymentMethod = typeof methods[number]["id"];
const ringName = t("SPUR Ring", "SPUR 智能戒指");
const wechatPrice = "¥" + ringPrice.cny.toLocaleString("zh-CN");
const initialOrbit = "0deg 90deg 125%";

const marks = {
  visa: "Visa", mastercard: "Mastercard", amex: "American Express",
  alipay: "Alipay", "wechat-pay": "WeChat Pay", stripe: "Stripe",
} as const;
const cards = ["visa", "mastercard", "amex"] as const;
const paymentMarks = [...cards, "alipay", "wechat-pay"] as const;

function Mark({ brand, decorative = false }: { brand: keyof typeof marks; decorative?: boolean }) {
  return <img className={`payment-mark mark-${brand}`} src={`/payment/${brand}.svg`} alt={decorative ? "" : marks[brand]} />;
}

function Check() {
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 8 3.4 3.4L13 4.6" /></svg>;
}

export default function CheckoutPage() {
  const [returned] = useState(() => new URLSearchParams(location.search));
  const restoredFinish = finishes.findIndex((option) => option.name === returned.get("finish"));
  const [finishIndex, setFinishIndex] = useState(Math.max(restoredFinish, 0));
  const restoredStep = steps.findIndex((item) => item.id === returned.get("step"));
  const [step, setStep] = useState(restoredStep >= 0 ? restoredStep : restoredFinish < 0 ? 0 : 2);
  const [chargingCase, setChargingCase] = useState(returned.get("case") === "1");
  const [warranty, setWarranty] = useState(returned.get("care") === "1");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    methods.find(({ id }) => id === returned.get("paymentMethod") && (locale === "zh" || id !== "wechat_pay"))?.id ?? "auto",
  );
  const [orbit, setOrbit] = useState(initialOrbit);
  const [cameraRevision, setCameraRevision] = useState(0);
  const [rotating, setRotating] = useState(false);
  const [view, setView] = useState<"3d" | "photo">("3d");
  const [showSpecs, setShowSpecs] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLElement>(null);
  const finish = finishes[finishIndex];
  const wechat = locale === "zh" && paymentMethod === "wechat_pay";
  const price = wechat ? wechatPrice : "$" + ringPrice.usd;
  const currency = wechat ? "人民币" : t("USD", "美元");
  const selection = new URLSearchParams({ finish: finish.name, step: steps[step].id });
  if (chargingCase) selection.set("case", "1");
  if (warranty) selection.set("care", "1");
  if (paymentMethod !== "auto") selection.set("paymentMethod", paymentMethod);
  const chineseWallet = new URLSearchParams(selection);
  chineseWallet.set("paymentMethod", "wechat_pay");

  // Return mobile customers directly to their selection after switching language or leaving Stripe.
  useEffect(() => {
    if (restoredFinish >= 0 && window.matchMedia("(max-width: 760px)").matches) {
      panel.current?.scrollIntoView({ block: "start" });
    }
  }, [restoredFinish]);

  function goToStep(next: number) {
    if (checkoutLoading) return;
    setCheckoutError("");
    setStep(next);
    requestAnimationFrame(() => {
      heading.current?.parentElement?.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "nearest" });
    });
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
        headers: { "Content-Type": "application/json", "Accept-Language": locale },
        body: JSON.stringify({ color: finish.name, chargingCase, warranty, locale, paymentMethod }),
      });
      if (!response.headers.get("content-type")?.includes("application/json")) {
        throw new Error("Invalid response");
      }
      const result = await response.json() as { url?: string; error?: string };
      if (!response.ok || !result.url) {
        setCheckoutError(result.error || t("Unable to start checkout. Please try again.", "无法打开付款页面，请重试。"));
        setCheckoutLoading(false);
        return;
      }
      window.location.assign(result.url);
    } catch {
      setCheckoutError(t("Unable to connect to checkout. Please try again shortly.", "暂时无法连接到付款页面，请稍后重试。"));
      setCheckoutLoading(false);
    }
  }

  return (
    <main className="configurator" data-finish={finish.name}>
      <header className="config-header">
        <a className="config-back" href={home} aria-label={t("Back to SPUR", "返回首页")}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7" /></svg>
          {t("Back to SPUR", "返回首页")}
        </a>
        <a className="config-brand" href={home} aria-label={t("SPUR home", "SPUR 首页")}>spur.</a>
        <a className="config-language" href={`${alternate.path}?${selection}`} lang={alternate.lang} hrefLang={alternate.lang}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" />
          </svg>
          {alternate.label}
        </a>
      </header>

      <div className="config-workspace">
        <section className="config-stage" aria-label={t("SPUR ring preview", "SPUR 智能戒指预览")}>
          <div className="config-stage-title">
            <span>{t("DESIGNED TO GO WITH YOU", "随行，随心")}</span>
            <h1>{t("Make it", "戴出")}<br /><em>{t("yours.", "你的风格")}</em></h1>
          </div>
          <div className="config-stage-product">
            {view === "photo" ? (
              <img key={finish.name} className="config-finish-photo" src={finish.reviewImage} alt={t(`${finish.label} SPUR ring`, `${finish.label} SPUR 智能戒指`)} />
            ) : (
              <Suspense fallback={<img className="config-finish-photo" src={finish.reviewImage} alt={finish.label} />}>
                <RingViewer color={finish.color} finish={finish.name} label={finish.label} poster={finish.reviewImage} orbit={orbit} cameraRevision={cameraRevision} rotating={rotating} onInteract={() => setRotating(false)} />
              </Suspense>
            )}
          </div>
          <div className="config-stage-floor" aria-hidden="true" />
          <div className="config-stage-meta"><p>{ringName} <span>{finish.code}</span></p><span>{view === "3d" ? t("Drag to rotate · Scroll to explore", "拖动旋转 · 滚动缩放") : t("Studio finish photograph", "产品实拍")}</span></div>
          <div className="config-view-toolbar" role="group" aria-label={t("Preview controls", "预览控制")}>
            <div className="config-view-switch" role="group" aria-label={t("Preview type", "预览方式")}>
              <button type="button" aria-pressed={view === "3d"} onClick={() => setView("3d")}>3D</button>
              <button type="button" aria-pressed={view === "photo"} onClick={() => setView("photo")}>{t("Photo", "实拍")}</button>
            </div>
            {view === "photo" && (
              <a className="config-studio-link" href={finish.image} target="_blank" rel="noopener noreferrer">
                {t("Studio shot", "棚拍原图")} <span aria-hidden="true">↗</span>
              </a>
            )}
            {view === "3d" && <>
              <button type="button" onClick={resetView} aria-label={t("Reset product view", "重置戒指视角")} title={t("Reset view", "重置视角")}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4v6h6M4 9a8.5 8.5 0 1 1 1.2 8" /></svg>
              </button>
              <button type="button" aria-pressed={rotating} onClick={() => setRotating((value) => !value)} aria-label={rotating ? t("Pause ring rotation", "暂停旋转") : t("Rotate ring automatically", "自动旋转戒指")}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
                  {rotating ? <path d="M8 5v14M16 5v14" /> : <path d="M6 4l13 8-13 8Z" />}
                </svg>
              </button>
              <button type="button" onClick={() => { setRotating(false); setOrbit("-51deg 122deg 120%"); setCameraRevision((value) => value + 1); }} aria-label={t("View ring from the front", "查看戒指正面")}>{t("Front", "正面")}</button>
            </>}
            <button type="button" className="config-detail-toggle" aria-expanded={showSpecs} aria-controls="ring-specifications" onClick={() => setShowSpecs((value) => !value)}>{t("Product details", "产品详情")} <span aria-hidden="true">{showSpecs ? "−" : "+"}</span></button>
          </div>
          {showSpecs && (
            <div className="config-specs" id="ring-specifications">
              <h2>{t("Small form. Clear thinking.", "小巧指环，理清思绪。")}</h2>
              <dl>
                <div><dt>{t("Capture", "记录")}</dt><dd>{t("One-touch voice recording", "一键录音")}</dd></div>
                <div><dt>{t("Battery", "续航")}</dt><dd>{t("Up to 8 hours of recording", "最长可录音 8 小时")}</dd></div>
                <div><dt>{t("Protection", "防护")}</dt><dd>{t("IP65 water and dust resistance", "IP65 级防尘防水")}</dd></div>
                <div><dt>{t("Companion app", "配套应用")}</dt><dd>{t("Transcription & AI summaries", "语音转文字和 AI 摘要")}</dd></div>
              </dl>
              <button type="button" onClick={() => setShowSpecs(false)}>{t("Close details", "收起详情")} ×</button>
            </div>
          )}
        </section>

        <section ref={panel} className="config-panel" aria-label={t("Configure your SPUR ring", "选购 SPUR 智能戒指")}>
          <nav className="config-steps" aria-label={t("Configuration steps", "选购步骤")}>
            {steps.map(({ id, label }, index) => <button type="button" key={id} aria-current={step === index ? "step" : undefined} onClick={() => goToStep(index)} disabled={checkoutLoading}><span aria-hidden="true">{index < step ? <Check /> : index + 1}</span>{label}</button>)}
          </nav>
          <div className="config-panel-content">
            <h2 ref={heading} tabIndex={-1}>{steps[step].title}</h2>
            {steps[step].intro && <p className="config-panel-intro">{steps[step].intro}</p>}

            {step === 0 && (
              <div className="config-finishes" role="group" aria-label={t("Ring finish", "戒指颜色")}>
                {finishes.map((option, index) => (
                  <button type="button" key={option.name} aria-pressed={index === finishIndex}
                    onClick={() => setFinishIndex(index)} style={{ "--finish-color": option.swatch } as CSSProperties}>
                    <span className="config-check"><Check /></span>
                    <img src={option.reviewImage} alt="" />
                    <span className="finish-label"><span className="config-swatch" />{option.label}</span>
                  </button>
                ))}
              </div>
            )}

            {step === 1 && <div className="config-packages">
              <div className="config-included"><span aria-hidden="true"><Check /></span><div><strong>{ringName}</strong><p>{t(`${finish.label} finish`, finish.label)} · {price} {currency}</p></div><span>{t("Selected", "已选")}</span></div>
              <label className="config-option">
                <input type="checkbox" checked={chargingCase} onChange={(event) => setChargingCase(event.target.checked)} />
                <img className="config-case-cutout" src="/photos/charging-case.webp" alt="" />
                <span className="config-option-copy"><strong>{t("Mobile charging case", "便携充电盒")}</strong><small>{t("Request a case with your order", "随订单申请加购充电盒")}</small></span>
                <span className="config-option-switch" aria-hidden="true" />
              </label>
              <label className="config-option">
                <input type="checkbox" checked={warranty} onChange={(event) => setWarranty(event.target.checked)} />
                <svg className="config-care-icon" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                  <path d="M40 8c9 7 18 10 26 11v20c0 16-11 27-26 34-15-7-26-18-26-34V19c8-1 17-4 26-11Z" stroke="currentColor" strokeWidth="2.5" />
                  <path d="m28 40 8 8 17-19" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="config-option-copy"><strong>{t("Extended care", "延保服务")}</strong><small>{t("Enquire about 5-year cover", "咨询 5 年保障计划")}</small></span>
                <span className="config-option-switch" aria-hidden="true" />
              </label>
              <p className="config-option-note">{t("You’ll only pay for the ring today. We’ll confirm availability and any extra costs separately.", "我们会随订单记录你的选配需求，另行确认是否可提供及相关费用。本次仅收取戒指费用。")}</p>
            </div>}

            {step === 2 && <div className="config-review">
              <div className="config-review-product">
                <img src={finish.reviewImage} alt="" />
                <div>
                  <dl>
                    <div><dt>{ringName}</dt><dd>{price}.00 {currency}</dd></div>
                    <div><dt>{t("Finish", "颜色")}</dt><dd>{finish.label}</dd></div>
                  </dl>
                  <button type="button" onClick={() => goToStep(0)}>{t("Edit finish", "更换颜色")}</button>
                </div>
              </div>
              {(chargingCase || warranty) ? <>
                <dl className="config-review-extras">
                  {chargingCase && <div><dt>{t("Charging case", "充电盒")}</dt><dd>{t("Requested", "申请加购")}</dd></div>}
                  {warranty && <div><dt>{t("Extended care", "延保服务")}</dt><dd>{t("Enquiry requested", "申请咨询")}</dd></div>}
                </dl>
                <p className="config-option-note">{t("Extras are excluded from today’s total. We’ll confirm availability and costs separately.", "戒指价格不含选配项目。我们会另行确认是否可提供及相关费用。")}</p>
              </> : <p className="config-option-note">{t("You’ll enter your contact and billing details at checkout.", "请在下一步填写联系方式和账单信息。")}</p>}
            </div>}
          </div>

          <div className="config-panel-footer">
            {step === 2 && (
              <fieldset className="config-payment" disabled={checkoutLoading}>
                <legend>{t("Payment method", "支付方式")}</legend>
                <div>
                  {methods.map(({ id, label }) => id === "wechat_pay" && locale === "en" ? (
                    <a key={id} href={`/zh/preorder/?${chineseWallet}`} hrefLang="zh-CN"
                      aria-label={`WeChat Pay · Open Chinese checkout at ${wechatPrice} CNY`}>
                      <span><Mark brand="wechat-pay" decorative />WeChat Pay<small>中文 · CNY ↗</small></span>
                    </a>
                  ) : (
                    <label key={id}>
                      <input type="radio" name="paymentMethod" value={id} checked={paymentMethod === id}
                        onChange={() => { setPaymentMethod(id); setCheckoutError(""); }} />
                      <span>
                        {id === "auto"
                          ? <span className="card-marks">{cards.map((brand) => <Mark key={brand} brand={brand} decorative />)}</span>
                          : <Mark brand={id === "alipay" ? "alipay" : "wechat-pay"} decorative />}
                        {label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            {checkoutError && <p className="config-payment-error" role="alert">{checkoutError}</p>}
            <div className="config-price" aria-live="polite" aria-atomic="true">
              <div>{step === 2 ? t("Ring subtotal", "戒指小计") : ringName}<span>{finish.label}</span></div>
              <strong>{price} <small>{currency}</small></strong>
            </div>
            <div className="config-actions">
              {step > 0 && <button type="button" className="config-previous" onClick={() => goToStep(step - 1)} disabled={checkoutLoading} aria-label={t("Previous configuration step", "上一步")}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7" /></svg>
              </button>}
              <button className="config-continue" type="button" disabled={checkoutLoading} onClick={step === 2 ? startCheckout : () => goToStep(step + 1)}>
                {checkoutLoading ? t("Connecting to checkout…", "正在打开付款页面…")
                  : step === 2 && wechat ? `微信支付 ${price}` : steps[step].action}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 12h18m-7-7 7 7-7 7" /></svg>
              </button>
            </div>
            <p className="config-secure">
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35">
                <rect x="3" y="7" width="10" height="8" rx="2" />
                <path d="M5 7V4.5a3 3 0 0 1 6 0V7M8 10v2" />
              </svg>
              {t("Secure checkout with", "安全支付服务由")} <Mark brand="stripe" />{t("", "提供")}
            </p>
            {step !== 2 && (
              <div className="payment-badges" role="group" aria-label={t("Payment options", "支付方式")}>
                {paymentMarks.map((brand) => <span key={brand}><Mark brand={brand} /></span>)}
              </div>
            )}
          </div>
        </section>
      </div>
      <footer className="config-bottom">
        <span>{t("ENGINEERED FOR EVERYDAY INSPIRATION.", "为日常灵感而生。")}</span>
        <nav aria-label={t("Legal", "法律信息")}><a href={home + "privacy/"}>{t("Privacy", "隐私政策")}</a><a href={home + "terms/"}>{t("Terms", "服务条款")}</a></nav>
      </footer>
    </main>
  );
}
