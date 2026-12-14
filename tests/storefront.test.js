// Run after npm run build. Check the exact HTML that is published to Vercel.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = path => readFileSync(new URL("../dist" + path + "index.html", import.meta.url), "utf8");

for (const [base, other, lang, title, preorder, privacy, terms] of [
  ["/", "/zh/", "en", "Turn your instant", "Pre-order your SPUR Ring", "Privacy Policy", "Terms of Service"],
  ["/zh/", "/", "zh-CN", "念头一闪", "预订 SPUR 智能戒指", "隐私政策", "服务条款"],
]) {
  test(lang + " storefront and checkout entry points", () => {
    const home = read(base);
    assert.ok(home.includes('<html lang="' + lang + '">') && home.includes(title));
    assert.doesNotMatch(home, /\{\{\w+\}\}/);
    assert.ok(home.includes('class="language" href="' + other + '"'));
    assert.ok(home.includes('href="' + base + 'preorder/"'));
    assert.equal(home.match(/class="card"/g)?.length, 6);
    const shop = read(base + "preorder/");
    assert.ok(shop.includes('<html lang="' + lang + '">') && shop.includes(preorder));
    assert.match(shop, /<script type="module"[^>]+src="\/assets\//);
  });

  test(lang + " policy navigation", () => {
    for (const [path, heading] of [["privacy/", privacy], ["terms/", terms]]) {
      const page = read(base + path);
      assert.ok(page.includes('<html lang="' + lang + '">'));
      assert.ok(page.includes("<h1>" + heading + "</h1>"));
      assert.ok(page.includes('href="' + other + path + '"'));
      assert.ok(page.includes('href="' + base + 'preorder/"'));
    }
  });
}
