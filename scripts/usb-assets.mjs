import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const { projects } = JSON.parse(
  await readFile(new URL("data/catalog.json", root)),
);
const directory = new URL("public/usb/", root);
await mkdir(directory, { recursive: true });
const manifest = {};
const project = projects.find(({ id }) => id === "wildboar-lab");
for (const release of project?.releases ?? []) {
  for (const asset of release.assets) {
    if (
      !asset.api ||
      !/^[a-f0-9]{64}$/.test(asset.sha ?? "") ||
      !/^wildboar_lab-[\w.-]+\.fap$/.test(asset.name) ||
      !asset.url.startsWith(
        "https://github.com/WildBoar-Lab/WildBoar-Lab/releases/download/",
      )
    )
      continue;
    const file = new URL(asset.name, directory);
    try {
      let bytes = await readFile(file).catch(() => null);
      const matches = (data) =>
        data &&
        data.length === asset.size &&
        createHash("sha256").update(data).digest("hex") === asset.sha;
      if (!matches(bytes)) {
        const response = await fetch(asset.url, {
          signal: AbortSignal.timeout(20_000),
        });
        if (!response.ok) throw new Error("HTTP " + response.status);
        bytes = Buffer.from(await response.arrayBuffer());
        if (!matches(bytes)) throw new Error("Release checksum mismatch");
        const temp = new URL(asset.name + ".tmp", directory);
        await writeFile(temp, bytes);
        await rename(temp, file);
      }
      manifest[asset.name] = {
        sha: asset.sha,
        md5: createHash("md5").update(bytes).digest("hex"),
      };
    } catch (error) {
      console.warn(
        asset.name + " unavailable for USB installation:",
        error.message,
      );
    }
  }
}
await writeFile(
  new URL("manifest.json", directory),
  JSON.stringify(manifest) + "\n",
);
console.log("USB installation files verified:", Object.keys(manifest).length);
