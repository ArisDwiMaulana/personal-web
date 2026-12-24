const { test } = require("node:test");
const assert = require("node:assert/strict");

const escapeHtml = require("../hooks/utils/escapeHtml.js");
const parseH2AndSidebar = require("../hooks/utils/parser.js");
const getNextPrevArticle = require("../hooks/utils/getNextPrevArticle.js");
const getRelatedArticles = require("../hooks/utils/getRelatedArticles.js");

function makeRecord(data) {
  return {
    id: data.id,
    getString(key) {
      return data[key] == null ? "" : String(data[key]);
    },
  };
}

test("escapeHtml escapes dangerous HTML characters", () => {
  assert.equal(
    escapeHtml(`<img src=x onerror="alert('xss')">&`),
    "&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt;&amp;",
  );
  assert.equal(escapeHtml(null), "");
});

test("parseH2AndSidebar handles attributes, multiline, inner tags, and duplicates", () => {
  const input = `
    <h2>Intro</h2>
    <h2 class="foo" id="old">Intro</h2>
    <h2 data-x="1">
      Setup <code>SSH</code>
    </h2>
    <p>body</p>
  `;
  const { cleanHtml, sidebarItems } = parseH2AndSidebar(input);

  assert.deepEqual(sidebarItems, [
    { text: "Intro", targetId: "intro" },
    { text: "Intro", targetId: "intro-2" },
    { text: "Setup SSH", targetId: "setup-ssh" },
  ]);
  assert.match(cleanHtml, /<h2 id="intro">Intro<\/h2>/);
  assert.match(cleanHtml, /<h2 class="foo" id="intro-2">Intro<\/h2>/);
  assert.match(cleanHtml, /<h2 data-x="1" id="setup-ssh">/);
  assert.doesNotMatch(cleanHtml, /id="old"/);
});

test("getNextPrevArticle filters published and uses right direction", () => {
  const calls = [];
  global.$app = {
    findRecordsByFilter(collection, filter, sort, limit, offset, params) {
      calls.push({ collection, filter, sort, limit, params });
      if (filter.includes("date <")) {
        return [makeRecord({ title: "Older", slug: "older" })];
      }
      if (filter.includes("date >")) {
        return [makeRecord({ title: "Newer", slug: "newer" })];
      }
      return [];
    },
  };

  const result = getNextPrevArticle(
    makeRecord({ id: "2", date: "2026-11-22 00:00:00.000Z" }),
  );
  assert.deepEqual(result, {
    prev: { title: "Older", slug: "older" },
    next: { title: "Newer", slug: "newer" },
  });
  assert.equal(calls[0].sort, "-date");
  assert.match(calls[0].filter, /status = "published"/);
  assert.equal(calls[1].sort, "date");
  assert.match(calls[1].filter, /status = "published"/);
});

test("getNextPrevArticle returns nulls when date is missing", () => {
  assert.deepEqual(getNextPrevArticle(makeRecord({ id: "1", date: "" })), {
    prev: null,
    next: null,
  });
});

test("getRelatedArticles returns empty array when tags are empty", () => {
  assert.deepEqual(getRelatedArticles(makeRecord({ id: "1", tags: "   " })), []);
});

test("getRelatedArticles caps results at 5 and filters published", () => {
  let captured = null;
  global.$app = {
    findRecordsByFilter(collection, filter, sort, limit, offset, params) {
      captured = { collection, filter, sort, limit, offset, params };
      return [
        makeRecord({
          id: "2",
          title: "Related",
          slug: "related",
          reading_time: "5 menit",
          date: "2026-11-20 00:00:00.000Z",
          tags: "linux ssh",
        }),
      ];
    },
  };

  const items = getRelatedArticles(makeRecord({ id: "1", tags: "linux ssh" }));
  assert.equal(items.length, 1);
  assert.equal(captured.limit, 5);
  assert.match(captured.filter, /status = "published"/);
  assert.deepEqual(items[0].tags, ["linux", "ssh"]);
});
