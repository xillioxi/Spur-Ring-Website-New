import { createRoot } from "react-dom/client";
import CheckoutPage from "./CheckoutPage";
import { alternate, home, t } from "./checkoutLocale";
import "./checkout.css";

const returnedFromPayment = new URLSearchParams(location.search).has("session_id");

createRoot(document.getElementById("root")!).render(
  returnedFromPayment ? (
    <main className="checkout-status-page">
      <section className="checkout-status-card">
        <h1>{t("Thank you for choosing SPUR.", "感谢你选择 SPUR。")}</h1>
        <p className="checkout-status-copy">{t("Check your email for your payment confirmation.", "请前往邮箱查看付款确认邮件。")}</p>
        <a className="checkout-status-action" href={home}>{t("Back to SPUR", "返回 SPUR 首页")}</a>
        <a className="config-language" href={alternate.path + location.search} lang={alternate.lang} hrefLang={alternate.lang}>{alternate.label}</a>
      </section>
    </main>
  ) : <CheckoutPage />
);
