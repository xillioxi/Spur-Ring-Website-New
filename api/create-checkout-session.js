import Stripe from "stripe";
import ringPrice from "../shared/ring-price.json" with { type: "json" };

const catalogPriceId = "price_1U10I32MUQ7TMzzGlklndE3Z";

function reply(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(payload));
}

export default async function checkout(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return reply(response, 405, { error: "Use POST to start checkout." });
  }

  let body = request.body;
  try {
    if (body === undefined) {
      const chunks = [];
      let bytes = 0;
      for await (const chunk of request) {
        bytes += chunk.length;
        if (bytes > 8192) return reply(response, 413, { error: "Request is too large." });
        chunks.push(chunk);
      }
      body = Buffer.concat(chunks).toString("utf8");
    }
    if (typeof body === "string") body = JSON.parse(body);
  } catch {
    return reply(response, 400, { error: "Invalid checkout request." });
  }
  if (!["Rose Gold", "Silver"].includes(body?.color)) {
    return reply(response, 400, { error: "Choose Rose Gold or Silver." });
  }
  if (!process.env.STRIPE_SECRET_KEY) {
    return reply(response, 503, { error: "Payment is currently unavailable." });
  }

  const origin = process.env.SITE_URL || (process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`) || "http://127.0.0.1:5173";
  const page = new URL("/preorder/", origin);
  const selection = new URLSearchParams({ finish: body.color });
  if (body.chargingCase === true) selection.set("case", "1");
  if (body.warranty === true) selection.set("care", "1");
  const metadata = {
    color: body.color,
    charging_case: body.chargingCase === true ? "Selected" : "Not selected",
    warranty: body.warranty === true ? "Selected" : "Not selected",
  };
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const catalogPrice = await stripe.prices.retrieve(catalogPriceId);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{
        quantity: 1,
        price_data: {
          product: catalogPrice.product,
          currency: "usd",
          unit_amount: ringPrice.usd * 100,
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
    return reply(response, 502, { error: "Unable to start checkout. Please try again." });
  }
}
