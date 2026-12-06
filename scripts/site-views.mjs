import { readFile, writeFile } from "node:fs/promises";

const site = JSON.parse(
  await readFile(new URL("../data/site.json", import.meta.url), "utf8"),
);
const snapshot = new URL("../data/site-views.json", import.meta.url);
const key = new URL(site.origin).host + site.base.slice(0, -1);
try {
  const response = await fetch(`https://hits.sh/api/urns/${key}`, {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Hits HTTP ${response.status}`);
  const { total } = await response.json();
  if (!Number.isSafeInteger(total) || total < 0)
    throw new Error("Invalid pageview total");
  await writeFile(snapshot, JSON.stringify({ total }, null, 2) + "\n");
  console.log("Site pageview snapshot:", total);
} catch (error) {
  await readFile(snapshot, "utf8");
  console.warn("Using saved pageview total:", error.message);
}
