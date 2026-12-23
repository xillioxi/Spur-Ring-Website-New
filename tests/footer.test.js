// Exercise the generated HTML, including routes that do not have a source index.html.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const dist = path => new URL("../dist" + path, import.meta.url);
const read = path => readFileSync(dist(path + "index.html"), "utf8");
const routes = [
  "our-thinking", "press", "careers", "contact", "preorder", "a-day-with-spur",
  "building-spur", "downloads", "support", "connectors", "security", "faqs",
  "terms", "privacy", "cookies",
];

for (const [base, alternate, lang, guide] of [
  ["/", "/zh/", "en", "en"],
  ["/zh/", "/", "zh-CN", "zh"],
]) {
  test(lang + " pages contain the same working footer and language links", () => {
    const titles = new Set();
    const expected = routes.map(slug => base + slug + "/");
    for (const path of [base, ...expected]) {
      const html = read(path);
      const footers = [...html.matchAll(/<footer class="site-footer"[^>]*>([\s\S]*?)<\/footer>/g)];
      assert.equal(footers.length, 1, path);
      const footer = footers[0][1];
      assert.ok(html.includes('id="top"'), path);
      assert.ok(html.includes('<html lang="' + lang + '">'), path);
      assert.ok(html.includes('href="/spur-ring.svg?v=3"'), path + " missing current Spur icon");
      assert.doesNotMatch(html, /\{\{\w+\}\}/);
      assert.match(footer, /type="email"[^>]+required/);
      assert.match(footer, /action="mailto:[^"]+"/);
      assert.match(footer, /href="#top"/);
      const hrefs = [...footer.matchAll(/href="(\/[^"]+)"/g)].map(m => m[1]);
      for (const target of expected) assert.ok(hrefs.includes(target), path + " missing " + target);
      assert.ok(hrefs.every(url => expected.includes(url)), path + " has a wrong-language footer link");
      const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
      assert.ok(title && !titles.has(title), path);
      titles.add(title);
      if (path === base || path === base + "preorder/") continue;
      assert.ok(html.includes('href="' + alternate + path.slice(base.length) + '"'), path);
      assert.match(html, /<h1>[^<]+<\/h1>/);
      for (const [, target] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
        const pathOnly = target.split(/[?#]/)[0];
        const file = pathOnly.endsWith("/") ? pathOnly + "index.html" : pathOnly;
        assert.ok(existsSync(dist(file)), path + " references missing " + target);
      }
    }
  });

  test(lang + " support, downloads, press assets and FAQ content are available", () => {
    const pdf = "/guides/spur-quick-start-" + guide + ".pdf";
    assert.equal(readFileSync(dist(pdf)).subarray(0, 5).toString(), "%PDF-");
    for (const slug of ["downloads/", "support/"]) {
      assert.ok(read(base + slug).includes('href="' + pdf + '" download'));
    }
    assert.equal(read(base + "press/").match(/\.webp" download/g)?.length, 3);
    const faq = read(base + "faqs/");
    assert.ok(faq.match(/<details><summary>.+?<\/summary><p>.+?<\/p>/g)?.length >= 7);
    assert.match(faq, guide === "en" ? /charging case/ : /充电盒/);
  });

  test(lang + " editorial pages provide accessible tools and assets", () => {
    assert.match(read(base + "a-day-with-spur/"), /data-copy="shots"/);
    const kit = "/press/spur-press-kit.zip";
    assert.ok(read(base + "press/").includes('href="' + kit + '" download'));
    assert.equal(readFileSync(dist(kit)).subarray(0, 2).toString(), "PK");
    assert.equal(read(base + "support/").match(/<details id=/g)?.length, 5);
    assert.equal(read(base + "faqs/").match(/<details><summary>/g)?.length, 15);
    assert.match(read(base + "contact/"), /data-topic="orders"/);
    assert.match(read(base + "connectors/"), /data-copy="prompt"/);
    for (const slug of routes.filter(s => s !== "preorder")) {
      const html = read(base + slug + "/");
      assert.ok(html.includes('src="/pages.js"'));
      assert.ok(html.includes('class="related"'));
      const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
      assert.equal(new Set(ids).size, ids.length, slug + " has duplicate ids");
      for (const [, id] of html.matchAll(/(?:href="#|aria-controls="|data-copy=")([^"]+)"/g)) {
        assert.ok(ids.includes(id), slug + " has no target for " + id);
      }
    }
  });

  test(lang + " original policy text and links remain intact", () => {
    for (const slug of ["privacy", "terms"]) {
      const route = base + slug + "/";
      const src = readFileSync(new URL("../public" + route + "index.html", import.meta.url), "utf8");
      const body = html => html.match(/<article>([\s\S]+?)<\/article>/)[1]
        .replace(/<section id="section-\d+">/g, "<section>").replace(/\s+/g, " ").trim();
      assert.equal(body(read(route)), body(src));
    }
  });
}
