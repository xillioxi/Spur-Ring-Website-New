// Run with node --test tests/checkout.test.js. No Stripe account or network required.
import assert from "node:assert/strict";
import { test } from "node:test";
import Stripe from "stripe";
import checkout from "../api/create-checkout-session.js";
import ringPrice from "../shared/ring-price.json" with { type: "json" };

const site = "https://example.test";
const checkoutUrl = "https://checkout.example.test/pay";
const sdk = new Stripe("offline");

function mockStripe(t) {
  process.env.STRIPE_SECRET_KEY = "offline";
  process.env.SITE_URL = site;
  const retrieve = t.mock.method(Object.getPrototypeOf(sdk.prices), "retrieve", async () => ({ product: "prod_ring" }));
  const create = t.mock.method(Object.getPrototypeOf(sdk.checkout.sessions), "create", async () => ({ url: checkoutUrl }));
  return { retrieve, create };
}

async function submit(body, language = "en") {
  const response = {
    writeHead(status, headers) {
      this.status = status;
      assert.equal(headers["Cache-Control"], "no-store");
    },
    end(json) { this.body = JSON.parse(json); },
  };
  await checkout({ method: "POST", headers: { "accept-language": language }, body }, response);
  return response;
}

for (const locale of ["en", "zh"]) {
  for (const paymentMethod of ["auto", "alipay", "wechat_pay"]) {
    test(`${locale} checkout with ${paymentMethod}`, async (t) => {
      const { retrieve, create } = mockStripe(t);
      const result = await submit(JSON.stringify({
        locale, paymentMethod, color: "Rose Gold", chargingCase: true, warranty: true,
        currency: "cny", amount: 1, quantity: 12, success_url: "https://untrusted.test",
      }));
      assert.equal(result.status, 200);
      assert.deepEqual(result.body, { url: checkoutUrl });
      assert.equal(retrieve.mock.callCount(), 1);
      assert.equal(create.mock.callCount(), 1);
      const session = create.mock.calls[0].arguments[0];
      assert.equal(session.locale, locale);
      assert.equal(session.mode, "payment");
      assert.equal(session.custom_text.submit.message, locale === "zh" ? "SPUR 智能戒指 · 玫瑰金（含便携充电盒）" : "SPUR Ring · Rose Gold · Charging case included");
      assert.deepEqual(session.payment_method_types, paymentMethod === "auto" ? undefined : [paymentMethod]);
      assert.deepEqual(session.payment_method_options, paymentMethod === "alipay" ? undefined : { wechat_pay: { client: "web" } });
      const useYuan = locale === "zh" && paymentMethod === "wechat_pay";
      assert.deepEqual(session.line_items, [{
        quantity: 1,
        price_data: {
          product: "prod_ring", currency: useYuan ? "cny" : "usd",
          unit_amount: useYuan ? 158800 : ringPrice.usd * 100,
        },
      }]);
      assert.equal(session.allow_promotion_codes, true);
      assert.equal(session.billing_address_collection, "required");
      assert.equal(session.phone_number_collection.enabled, true);
      assert.equal(session.customer_creation, "always");
      assert.deepEqual(session.metadata, { color: "Rose Gold", charging_case: "Included", warranty: "Selected" });
      assert.deepEqual(session.payment_intent_data.metadata, session.metadata);
      const page = site + (locale === "zh" ? "/zh/preorder/" : "/preorder/");
      assert.equal(session.success_url, page + "?session_id={CHECKOUT_SESSION_ID}");
      const cancel = new URL(session.cancel_url);
      assert.equal(cancel.origin + cancel.pathname, page);
      assert.equal(cancel.searchParams.get("finish"), "Rose Gold");
      assert.equal(cancel.searchParams.has("case"), false);
      assert.equal(cancel.searchParams.get("care"), "1");
      assert.equal(cancel.searchParams.get("paymentMethod"), paymentMethod === "auto" ? null : paymentMethod);
    });
  }
}

test("the charging case is included even if an older client opts out or sends no case flag", async (t) => {
  const { create } = mockStripe(t);
  for (const legacy of [{ chargingCase: false }, {}]) {
    await submit({ color: "Silver", ...legacy });
    const session = create.mock.calls.at(-1).arguments[0];
    assert.equal(session.metadata.charging_case, "Included");
    assert.equal(session.payment_intent_data.metadata.charging_case, "Included");
    assert.equal(session.metadata.warranty, "Not selected");
    assert.equal(session.custom_text.submit.message, "SPUR Ring · Silver · Charging case included");
    assert.equal(session.line_items.length, 1);
    assert.equal(session.line_items[0].price_data.unit_amount, 22000);
    assert.equal(session.cancel_url, site + "/preorder/?finish=Silver");
  }
});

test("Chinese WeChat Pay ignores client prices and preserves the selected finish on cancellation", async (t) => {
  const { create } = mockStripe(t);
  await submit({ color: "Silver", locale: "zh", paymentMethod: "wechat_pay", currency: "usd", unit_amount: 1 });
  const session = create.mock.calls[0].arguments[0];
  assert.equal(session.line_items[0].price_data.currency, "cny");
  assert.equal(session.line_items[0].price_data.unit_amount, 158800);
  assert.equal(session.cancel_url, site + "/zh/preorder/?finish=Silver&paymentMethod=wechat_pay");
});

test("older clients retain dynamic checkout in English", async (t) => {
  const { create } = mockStripe(t);
  await submit({ color: "Silver" });
  const session = create.mock.calls[0].arguments[0];
  assert.equal(session.locale, "en");
  assert.equal(session.payment_method_types, undefined);
  assert.equal(session.cancel_url, site + "/preorder/?finish=Silver");
});

test("reject invalid input before Stripe and localize malformed requests", async (t) => {
  const { retrieve } = mockStripe(t);
  for (const body of ["{", { locale: "../" }, { color: "Gold" }, { paymentMethod: ["wechat_pay"] }]) {
    const input = typeof body === "string" ? body : { color: "Silver", locale: "zh", ...body };
    const result = await submit(input, "zh-CN");
    assert.equal(result.status, 400);
    assert.match(result.body.error, /\p{Script=Han}/u);
  }
  assert.equal(retrieve.mock.callCount(), 0);
});

test("wallet failures offer another method without exposing Stripe details or switching silently", async (t) => {
  const { create } = mockStripe(t);
  create.mock.mockImplementation(async () => { throw new Error("private Stripe error"); });
  for (const locale of ["zh", "en"]) {
    const result = await submit({ color: "Silver", locale, paymentMethod: "wechat_pay" });
    assert.equal(result.status, 502);
    assert.match(result.body.error, locale === "zh" ? /银行卡或其他方式/ : /Card or other methods/);
    assert.doesNotMatch(result.body.error, /private Stripe error/);
  }
  assert.equal(create.mock.callCount(), 2);
});

test("missing credentials leave all payment methods unavailable", async (t) => {
  const { retrieve } = mockStripe(t);
  delete process.env.STRIPE_SECRET_KEY;
  const result = await submit({ color: "Silver", locale: "zh" });
  assert.equal(result.status, 503);
  assert.match(result.body.error, /暂不可用/);
  assert.equal(retrieve.mock.callCount(), 0);
});
