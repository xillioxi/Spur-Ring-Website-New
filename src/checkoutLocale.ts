// The URL determines the language, including on a return from Stripe.
export const locale = location.pathname.startsWith("/zh/") ? "zh" : "en";
export const t = (en: string, zh: string) => locale === "zh" ? zh : en;
export const home = t("/", "/zh/");
export const alternate = {
  path: t("/zh/preorder/", "/preorder/"),
  lang: t("zh-CN", "en"),
  label: t("简体中文", "English"),
};
