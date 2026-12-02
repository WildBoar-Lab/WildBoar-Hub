import { mkdir, readFile, writeFile } from "node:fs/promises";
import { posix } from "node:path";
import MarkdownIt from "markdown-it";

const root = new URL("../", import.meta.url);
const site = JSON.parse(
  await readFile(new URL("data/site.json", root), "utf8"),
);
const snapshotFile = new URL("data/project-docs.json", root);
const projects = JSON.parse(
  await readFile(new URL("data/projects.json", root), "utf8"),
);
const previous = await readFile(snapshotFile, "utf8")
  .then(JSON.parse)
  .catch(() => ({}));
const snapshot = {};
const sync = process.argv.includes("--sync");
const md = new MarkdownIt({ html: false, linkify: true });

function rewrite(tokens, context) {
  for (const token of tokens) {
    const field =
      token.type === "image"
        ? "src"
        : token.type === "link_open"
          ? "href"
          : null;
    const value = field && token.attrGet(field);
    if (value && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(value)) {
      const source = new URL(context.path, "https://upstream.invalid/");
      const resolved = new URL(value, source);
      const path = decodeURI(resolved.pathname.slice(1));
      const page = context.pages.find((item) => item.path === path);
      const route =
        field === "href" && page
          ? context.base + page.id + resolved.hash
          : (field === "src" ? context.raw : context.blob) +
            resolved.pathname.slice(1) +
            resolved.search +
            resolved.hash;
      token.attrSet(field, route);
      if (field === "src") token.attrSet("loading", "lazy");
    }
    if (token.children) rewrite(token.children, context);
  }
}

function render(source, context) {
  // The upstream logo uses a plain HTML image. Convert that limited form to Markdown.
  const text = source.replace(
    /^\s*<img\s+src="([\w/.%-]+)"\s+alt="([^"\[\]]*)"[^>]*>\s*$/gm,
    "![$2]($1)\n",
  );
  const tokens = md.parse(text, {});
  rewrite(tokens, context);
  const ids = new Map();
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];
    if (token.type !== "heading_open") continue;
    const title = tokens[index + 1]?.content ?? "";
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}\s_-]/gu, "")
      .replace(/\s/g, "-");
    const count = ids.get(slug) ?? 0;
    ids.set(slug, count + 1);
    token.attrSet("id", count ? slug + "-" + count : slug);
  }
  // Render inert HTML. Vue never compiles expressions or components from upstream files.
  return md.renderer
    .render(tokens, md.options, {})
    .replaceAll("{{", "&#123;&#123;");
}

async function resolveRef(project, ref) {
  if (!sync) return ref;
  try {
    const token = process.env.GITHUB_TOKEN;
    const response = await fetch(
      `https://api.github.com/repos/${project.repo}/commits/${encodeURIComponent(ref)}`,
      {
        signal: AbortSignal.timeout(10_000),
        headers: token ? { Authorization: "Bearer " + token } : {},
      },
    );
    if (response.ok) {
      const { sha } = await response.json();
      if (/^[0-9a-f]{40}$/.test(sha)) return sha;
    }
  } catch {
    // Branch URLs still allow the saved document fallback.
  }
  return ref;
}

async function readDocument(project, page, ref, revision) {
  const key = project.repo + "/" + ref + "/" + page.path;
  const cached = previous[key];
  if (!sync && cached) return cached;
  try {
    const response = await fetch(
      `https://raw.githubusercontent.com/${project.repo}/${revision}/${page.path}`,
      {
        signal: AbortSignal.timeout(10_000),
        headers: cached?.etag ? { "If-None-Match": cached.etag } : {},
      },
    );
    if (response.status === 304 && cached) return cached;
    if (!response.ok) throw new Error("HTTP " + response.status);
    return {
      content: await response.text(),
      etag: response.headers.get("etag"),
    };
  } catch (error) {
    if (!cached) throw new Error(`Cannot load ${key}`, { cause: error });
    console.warn(`Using saved copy of ${key}: ${error.message}`);
    return cached;
  }
}

for (const project of projects.filter((project) => project.docs)) {
  const { ref, pages } = project.docs;
  const revision = await resolveRef(project, ref);
  const documents = await Promise.all(
    pages.map((page) => readDocument(project, page, ref, revision)),
  );
  for (const [index, page] of pages.entries()) {
    const doc = documents[index];
    snapshot[project.repo + "/" + ref + "/" + page.path] = doc;
    for (const ru of [false, true]) {
      const base = (ru ? "/ru" : "") + "/docs/projects/" + project.id + "/";
      const dir = new URL(base.slice(1), root);
      const blob = `https://github.com/${project.repo}/blob/${ref}/`;
      const raw = `https://raw.githubusercontent.com/${project.repo}/${ref}/`;
      const title = project.name + " · " + (ru ? page.ru : page.title);
      const html = render(doc.content, {
        path: posix.normalize(page.path),
        pages,
        base: site.base.slice(0, -1) + base,
        blob,
        raw,
      });
      const source = blob + page.path;
      const note = ru
        ? "Документ из репозитория проекта, на английском."
        : "Synced from the project repository.";
      const label = ru ? "Оригинал на GitHub" : "View source on GitHub";
      await mkdir(dir, { recursive: true });
      await writeFile(
        new URL(page.id + ".md", dir),
        `---\ntitle: ${JSON.stringify(title)}\n---\n\n# ${title}\n\n${note} [${label}](${source}).\n\n<div v-pre class="upstream-document">\n${html}</div>\n`,
      );
    }
  }
}
const output = JSON.stringify(snapshot, null, 2) + "\n";
if (output !== JSON.stringify(previous, null, 2) + "\n")
  await writeFile(snapshotFile, output);
console.log(`Project docs ready: ${Object.keys(snapshot).length} sources.`);
