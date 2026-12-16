// Run after npm run build. Check the exact HTML that is published to Vercel.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = path => readFileSync(new URL("../dist" + path + "index.html", import.meta.url), "utf8");

for (const [base, other, lang, title, preorder, privacy, terms] of [
  ["/", "/zh/", "en", "Turn your instant", "Pre-order your SPUR Ring", "Privacy Policy", "Terms of Service"],
  ["/zh/", "/", "zh-CN", "念头一闪", "预订 SPUR 智能戒指", "隐私政策", "服务条款"],
]) {
  test(lang + " storefront uses the Spur Ring browser icon", () => {
    for (const route of ["", "preorder/", "privacy/", "terms/"]) {
      const head = read(base + route).split("</head>")[0];
      for (const name of ["spur-ring.svg", "spur-ring-96.png", "favicon.ico", "apple-touch-icon.png"]) {
        const rel = name.startsWith("apple") ? "apple-touch-icon" : "icon";
        assert.ok(head.split("<link ").some(link => {
          const tag = link.split(">")[0];
          return tag.includes('rel="' + rel + '"') && tag.includes('href="/' + name + '?v=2"');
        }), base + route + " is missing " + name);
        assert.ok(readFileSync(new URL("../dist/" + name, import.meta.url)).length);
      }
    }
  });

  test(lang + " storefront and checkout entry points", () => {
    const home = read(base);
    if (lang === "en") assert.ok(home.includes("<title>Spur: Intent to Action</title>"));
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
