import { createRoot } from "react-dom/client";
import CheckoutPage from "./CheckoutPage";
import "./checkout.css";

const returnedFromPayment = new URLSearchParams(location.search).has("session_id");

createRoot(document.getElementById("root")!).render(
  returnedFromPayment ? (
    <main className="checkout-status-page">
      <section className="checkout-status-card">
        <h1>Thank you for choosing SPUR.</h1>
        <p className="checkout-status-copy">Check your email for your payment confirmation.</p>
        <a className="checkout-status-action" href="/">Back to SPUR</a>
      </section>
    </main>
  ) : <CheckoutPage />
);
