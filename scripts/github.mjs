import { readFile, writeFile } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8").then(JSON.parse);
const projects = await read("data/projects.json");
const path = new URL("data/catalog.json", root);
const headers = {
  Accept: "application/vnd.github+json",
  ...(process.env.GITHUB_TOKEN
    ? { Authorization: "Bearer " + process.env.GITHUB_TOKEN }
    : {}),
};
async function api(route, paginate = false) {
  const first = await fetch(
    "https://api.github.com" + route + (paginate ? "?per_page=100" : ""),
    { headers },
  );
  if (!first.ok) throw Error(route + " HTTP " + first.status);
  const result = await first.json();
  let response = first;
  while (paginate) {
    const next = /<([^>]+)>; rel="next"/.exec(
      response.headers.get("link") || "",
    )?.[1];
    if (!next) break;
    response = await fetch(next, { headers });
    if (!response.ok) throw Error("Pagination HTTP " + response.status);
    result.push(...(await response.json()));
  }
  return result;
}
try {
  const repositories = await api("/orgs/WildBoar-Lab/repos", true);
  const data = await Promise.all(
    projects.filter((p) => p.repo).map(async (p) => {
      const route = "/repos/" + p.repo;
      const [repo, releases, tags, issues] = await Promise.all([
        api(route),
        api(route + "/releases", true),
        api(route + "/tags", true),
        api(route + "/issues", true),
      ]);
      return {
        id: p.id,
        stars: repo.stargazers_count,
        pushed: repo.pushed_at,
        tags: tags.map((t) => t.name),
        issues: issues
          .filter((i) => !i.pull_request)
          .map((i) => ({ number: i.number, url: i.html_url })),
        releases: releases
          .filter((r) => !r.draft)
          .map((r) => ({
            version: r.tag_name,
            date: r.published_at,
            beta: r.prerelease,
            url: r.html_url,
            notes: r.body,
            assets: r.assets
              .filter((a) => a.name.endsWith(".fap"))
              .map((a) => {
                const match =
                  /(official|momentum)-([\d.]+)\.fap$/i.exec(a.name) ??
                  /_(official|momentum)_(?:mntm-)?([\d.]+)\.fap$/i.exec(a.name);
                return {
                  name: a.name,
                  url: a.browser_download_url,
                  size: a.size,
                  downloads: a.download_count,
                  sha: a.digest?.replace(/^sha256:/, "") ?? null,
                  firmware: match?.[1] ?? null,
                  target: match?.[2] ?? null,
                  api: match ? (p.api[match[2]] ?? null) : null,
                };
              }),
          })),
      };
    }),
  );
  await writeFile(
    path,
    JSON.stringify(
      {
        updated: new Date().toISOString(),
        repositories: repositories.map((r) => r.full_name),
        projects: data,
      },
      null,
      2,
    ) + "\n",
  );
} catch (e) {
  await read("data/catalog.json");
  console.warn("Using committed GitHub snapshot:", e.message);
}
