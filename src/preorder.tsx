import { createRoot } from "react-dom/client";
import CheckoutPage from "./CheckoutPage";
import { alternate, home, t } from "./checkoutLocale";
import "./checkout.css";

const returnedFromPayment = new URLSearchParams(location.search).has("session_id");

createRoot(document.getElementById("root")!).render(
  <>
    {returnedFromPayment ? (
      <main className="checkout-status-page">
        <section className="checkout-status-card">
          <h1>{t("Thank you for choosing SPUR.", "感谢你选择 SPUR。")}</h1>
          <p className="checkout-status-copy">{t("Check your email for your payment confirmation.", "请前往邮箱查看付款确认邮件。")}</p>
          <a className="checkout-status-action" href={home}>{t("Back to SPUR", "返回 SPUR 首页")}</a>
          <a className="config-language" href={alternate.path + location.search} lang={alternate.lang} hrefLang={alternate.lang}>{alternate.label}</a>
        </section>
      </main>
    ) : <CheckoutPage />}
    <aside className="shop-resources">
      <h2>{returnedFromPayment ? t("After your order", "订单与售后") : t("Before you order", "预订前须知")}</h2>
      <div>
        <a href={home + "faqs/#orders"} target="_blank" rel="noopener">{t("Orders and payments", "订单与支付")} ↗</a>
        <a href={home + "downloads/"} target="_blank" rel="noopener">{t("App compatibility", "应用兼容性")} ↗</a>
        <a href={home + "contact/?topic=orders"} target="_blank" rel="noopener">{t("Ask about an order", "咨询订单")} ↗</a>
      </div>
    </aside>
  </>
);
