import assert from "node:assert/strict";
import test from "node:test";

const templateRoot = new URL("../", import.meta.url);

test("builds the SignalLayer product shell", async () => {
  const { readFile } = await import("node:fs/promises");
  const [page, product, layout] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/signal-layer-app.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
  ]);
  assert.match(layout, /SignalLayer — LinkedIn content intelligence/);
  assert.match(page, /SignalLayerApp/);
  assert.match(product, /Good morning, Aditi/);
  assert.match(product, /Approval queue/);
  assert.match(product, /Qualified contacts/);
  assert.doesNotMatch(page + product + layout, /codex-preview|react-loading-skeleton|Your site is taking shape/);
});

test("packages the platform persistence declarations", async () => {
  const [{ readFile }, { access }] = await Promise.all([import("node:fs/promises"), import("node:fs/promises")]);
  const hosting = JSON.parse(await readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"));
  assert.equal(hosting.d1, "DB");
  assert.equal(hosting.r2, "FILES");
  await access(new URL("../drizzle/0000_smooth_plazm.sql", import.meta.url));
  assert.ok(templateRoot);
});
