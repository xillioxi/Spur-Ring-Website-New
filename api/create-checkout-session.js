import Stripe from "stripe";
import ringPrice from "../shared/ring-price.json" with { type: "json" };

const catalogPriceId = "price_1U10I32MUQ7TMzzGlklndE3Z";

function reply(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(payload));
}

export default async function checkout(request, response) {
  // The header covers requests that fail before we can read the chosen locale.
  let chinese = /^zh\b/i.test(request.headers?.["accept-language"] || "");
  const fail = (status, en, zh) => reply(response, status, { error: chinese ? zh : en });
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return fail(405, "Use POST to start checkout.", "请使用 POST 请求发起结账。");
  }

  let body = request.body;
  try {
    if (body === undefined) {
      const chunks = [];
      let bytes = 0;
      for await (const chunk of request) {
        bytes += chunk.length;
        if (bytes > 8192) return fail(413, "Request is too large.", "提交的数据过大。");
        chunks.push(chunk);
      }
      body = Buffer.concat(chunks).toString("utf8");
    }
    if (typeof body === "string") body = JSON.parse(body);
  } catch {
    return fail(400, "Invalid checkout request.", "结账请求无效，请刷新页面后重试。");
  }
  const { locale = "en", paymentMethod = "auto" } = body ?? {};
  if (!["en", "zh"].includes(locale)) {
    return fail(400, "Unsupported checkout language.", "暂不支持所选的结账语言。");
  }
  chinese = locale === "zh";
  if (!["auto", "alipay", "wechat_pay"].includes(paymentMethod)) {
    return fail(400, "Choose a payment method.", "请选择支付方式。");
  }
  if (!["Rose Gold", "Silver"].includes(body?.color)) {
    return fail(400, "Choose Rose Gold or Silver.", "请选择玫瑰金或银色。");
  }
  if (!process.env.STRIPE_SECRET_KEY) {
    return fail(503, "Payment is currently unavailable.", "支付服务暂不可用，请稍后再试。");
  }

  const origin = process.env.SITE_URL || (process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`) || "http://127.0.0.1:5173";
  const page = new URL(chinese ? "/zh/preorder/" : "/preorder/", origin);
  const selection = new URLSearchParams({ finish: body.color });
  if (body.chargingCase === true) selection.set("case", "1");
  if (body.warranty === true) selection.set("care", "1");
  if (paymentMethod !== "auto") selection.set("paymentMethod", paymentMethod);
  const metadata = {
    color: body.color,
    charging_case: body.chargingCase === true ? "Selected" : "Not selected",
    warranty: body.warranty === true ? "Selected" : "Not selected",
  };
  // Keep Stripe's dynamic payment methods unless the customer chose a specific wallet.
  const methods = {};
  // Only an explicit WeChat Pay selection on the Chinese storefront uses the fixed CNY price.
  const currency = chinese && paymentMethod === "wechat_pay" ? "cny" : "usd";
  if (paymentMethod !== "auto") methods.payment_method_types = [paymentMethod];
  if (paymentMethod !== "alipay") methods.payment_method_options = { wechat_pay: { client: "web" } };
  const summary = chinese
    ? `SPUR 智能戒指 · ${body.color === "Rose Gold" ? "玫瑰金" : "银色"}`
    : `SPUR Ring · ${body.color}`;
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const catalogPrice = await stripe.prices.retrieve(catalogPriceId);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale,
      ...methods,
      custom_text: { submit: { message: summary } },
      line_items: [{
        quantity: 1,
        price_data: {
          product: catalogPrice.product,
          currency,
          unit_amount: ringPrice[currency] * 100,
        },
      }],
      success_url: `${page}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${page}?${selection}`,
      customer_creation: "always",
      billing_address_collection: "required",
      phone_number_collection: { enabled: true },
      allow_promotion_codes: true,
      metadata,
      payment_intent_data: { metadata },
    });
    return reply(response, 200, { url: session.url });
  } catch {
    if (paymentMethod !== "auto") {
      return fail(502,
        "We couldn’t open this wallet. Try again or select “Card or other methods”.",
        "暂时无法使用该支付方式，请重试或选择“银行卡或其他方式”。");
    }
    return fail(502, "Unable to start checkout. Please try again.", "暂时无法结账，请稍后重试。");
  }
}
