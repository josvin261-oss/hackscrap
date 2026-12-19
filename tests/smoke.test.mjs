import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

test("built scrapbook has an app entry", () => {
  const html = readFileSync("dist/index.html", "utf8");
  assert.ok(html.includes('<div id="root"></div>'));
  assert.ok(readdirSync("dist/assets").some(name => name.endsWith(".js")));
});

test("event data includes the scrapbook content", () => {
  const data = readFileSync("src/data/hackClubEvents.ts", "utf8");
  assert.ok(data.includes("HACK_CLUB_EVENTS"));
  assert.ok(data.includes("Scrapyard"));
});
