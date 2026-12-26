import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseFeed } from "@/lib/feed";

const item = (title: string, link: string, date: string) =>
  `<item><title>${title}</title><link>${link}</link><pubDate>${date}</pubDate></item>`;
const DATE = "Fri, 15 May 2026 11:09:23 GMT";

describe("the Medium feed", () => {
  it("reads title, date and a link without tracking", () => {
    const xml = item(
      "<![CDATA[Reads & Writes]]>",
      "https://medium.com/@someone/post-1?source=rss-1",
      DATE,
    );
    assert.deepEqual(parseFeed(xml), [
      {
        title: "Reads & Writes",
        url: "https://medium.com/@someone/post-1",
        publishedAt: new Date(DATE),
      },
    ]);
  });

  it("decodes entities once", () => {
    const xml = item("A &amp;lt; B", "https://medium.com/p", DATE);
    assert.equal(parseFeed(xml)[0].title, "A &lt; B");
  });

  it("leaves out items that are broken or point elsewhere", () => {
    const xml = [
      item("No date", "https://medium.com/p", "soon"),
      item("Script", "javascript:alert(1)", DATE),
      item("Elsewhere", "https://example.com/medium.com", DATE),
      item("", "https://medium.com/p", DATE),
    ].join("");
    assert.deepEqual(parseFeed(xml), []);
    assert.deepEqual(parseFeed("<html>not a feed</html>"), []);
  });
});
