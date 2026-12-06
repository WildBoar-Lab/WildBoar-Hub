# WildBoar Hub

The English and Russian home of the independent WildBoar ecosystem. The portal includes the WildBoar Lab catalog, matching firmware downloads, module documentation and the WildBoar OS concept.

## Run locally

Use Node 20 or later and pnpm 9.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

```sh
pnpm data
pnpm typecheck
pnpm lint
pnpm build
python3 scripts/check-links.py
```

The build is in `.vitepress/dist`. `pnpm data` reads GitHub's public API and keeps the prior snapshot when GitHub is unavailable. For automated runs, set `GITHUB_TOKEN` in the build environment to increase the API limit. The token is never included in the output.

## USB installation

The build fetches eligible FAP assets from GitHub Releases, checks their declared SHA-256 digests, and packages verified copies with the static site. Run `pnpm usb-assets` before testing USB installation with the development server. The installer uses Web Serial on HTTPS or localhost. It checks the firmware and API, verifies the staged transfer, and saves a backup of an existing FAP before replacing it.

## Add a project

Add an entry to `data/projects.json` and run `pnpm data`. Each entry defines an approved public repository, device, categories and verified firmware/API mappings. Write its detail page in both locales and add its own screenshots and feature descriptions. The catalog lists approved projects only.

## Project documentation

Configure the source branch and Markdown files under `docs` in `data/projects.json`. The Pages workflow refreshes release data and project documents with `pnpm data`. Run `pnpm docs:sync` locally to refresh documents only. Builds render the saved source snapshot into both locales and link non-mirrored files back to GitHub. Russian navigation identifies upstream documents written in English. Additional Hub guides document portal-specific flows.

## Publish

Use the organization repository `WildBoar-Lab/WildBoar-Hub`. Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The workflow builds on updates to `main`, refreshes release data daily and accepts manual runs. Another repository can dispatch a `wildboar-release` event with a credential having Contents write access to the hub repository.

## Art and license

Mascot sources are in `scripts/sprites.mjs`. Run `node scripts/sprites.mjs` and rasterize the sprite sheet and social preview with `rsvg-convert`. The site is independent of Flipper Devices. Portal source is available under the MIT license.

## Public counters

GitHub stars and FAP download figures cover Lab and Link. USB installations use separate local assets. The site-wide pageview badge uses [Hits](https://hits.sh/privacy/) with a shared counter for English and Russian pages. It starts when enabled and counts pageviews.
