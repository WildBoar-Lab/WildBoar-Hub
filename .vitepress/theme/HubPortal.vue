<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useData, useRoute, withBase } from "vitepress";
import UsbInstall from "./UsbInstall.vue";
import LinkPage from "./LinkPage.vue";
import AppScreens from "./AppScreens.vue";
import { siteViewBadge } from "./site-views";
import viewSnapshot from "../../data/site-views.json";
import WildBoarMascot from "./WildBoarMascot.vue";
import { mascotEvent } from "./MascotEventBus";
import type { State } from "./MascotDialogues";
import seed from "../../data/catalog.json";
import projects from "../../data/projects.json";
const { lang, frontmatter } = useData();
const route = useRoute();
const ru = computed(
  () => lang.value === "ru" || route.path.startsWith(withBase("/ru/")),
);
const t = (en: string, local: string) => (ru.value ? local : en);
const url = (path: string) => withBase((ru.value ? "/ru" : "") + path);
const kind = computed(() =>
  route.path.endsWith("404.html")
    ? "missing"
    : frontmatter.value.portal || "missing",
);
const mode = computed<State>(
  () =>
    (
      ({
        home: "idle",
        catalog: "curious",
        lab: "radio",
        link: "radio",
        os: "root",
        missing: "searching",
      }) as Record<string, State>
    )[kind.value] || "reading",
);
const org = "https://github.com/WildBoar-Lab";
const snapshot = seed;
const loadedBadge = ref("");
type GitHubStats = { stars: number; downloads: number; pushed: string };
const githubRefresh = ref<Record<string, GitHubStats>>({});
const refreshAt = ref<string>();
const refreshing = ref(false);
const refreshFailed = ref(false);
const cacheKey = "wb-github-stats";
const starCount = (p: { id: string; stars?: number }) =>
  githubRefresh.value[p.id]?.stars ?? p.stars;

async function readGitHub<T>(path: string): Promise<T> {
  const response = await fetch("https://api.github.com/repos/" + path, {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("GitHub HTTP " + response.status);
  return response.json();
}

async function githubDownloads(repo: string) {
  type Release = {
    draft: boolean;
    assets: { name: string; download_count: number }[];
  };
  let total = 0;
  for (let page = 1; ; ++page) {
    const releases = await readGitHub<Release[]>(
      `${repo}/releases?per_page=100&page=${page}`,
    );
    for (const release of releases) {
      if (release.draft) continue;
      for (const asset of release.assets) {
        if (asset.name.endsWith(".fap")) total += asset.download_count;
      }
    }
    if (releases.length < 100) return total;
  }
}

async function refreshStatistics() {
  if (refreshing.value || refreshAt.value) return;
  refreshing.value = true;
  refreshFailed.value = false;
  const results = await Promise.allSettled(
    projects
      .filter((p) => p.repo)
      .map(async (p) => {
        const [item, downloads] = await Promise.all([
          readGitHub<{ stargazers_count: number; pushed_at: string }>(p.repo!),
          githubDownloads(p.repo!),
        ]);
        if (
          !Number.isSafeInteger(item.stargazers_count) ||
          !Number.isSafeInteger(downloads)
        )
          throw new Error("Unexpected GitHub statistics");
        return [
          p.id,
          { stars: item.stargazers_count, downloads, pushed: item.pushed_at },
        ] as const;
      }),
  );
  for (const result of results) {
    if (result.status === "fulfilled") {
      const [id, counts] = result.value;
      githubRefresh.value[id] = counts;
    } else {
      refreshFailed.value = true;
    }
  }
  if (refreshFailed.value) {
    mascotEvent(navigator.onLine ? "error" : "offline");
  } else {
    refreshAt.value = new Date().toISOString();
    try {
      sessionStorage.setItem(
        cacheKey,
        JSON.stringify({ stats: githubRefresh.value, at: refreshAt.value }),
      );
    } catch {
      /* Cache is optional. */
    }
  }
  refreshing.value = false;
}
type CatalogListing = { url: string; version: string; published: string };
type Project = Omit<(typeof projects)[number], "flipperCatalog"> & {
  flipperCatalog?: CatalogListing;
};
const entries = (projects as Project[]).map((p) => ({
  ...p,
  ...snapshot.projects.find((x) => x.id === p.id),
  url: p.repo ? "https://github.com/" + p.repo : undefined,
}));
const lab = entries.find((p) => p.id === "wildboar-lab")!;
const link = entries.find((p) => p.id === "wildboar-link")!;
const listing = lab.flipperCatalog;
const releases = lab.releases ?? [];
const recentReleases = entries
  .flatMap((project) =>
    (project.releases ?? []).map((release) => ({
      ...release,
      project: project.name,
    })),
  )
  .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
  .slice(0, 3);
const lastPush = computed(() =>
  entries
    .map(
      (project) =>
        githubRefresh.value[project.id]?.pushed ?? project.pushed ?? "",
    )
    .sort()
    .at(-1),
);
const latest = releases.find((r) => !r.beta);
const chosen = ref(latest?.version ?? releases[0]?.version ?? "");
const firmware = ref("official");
const release = computed(() =>
  releases.find((r) => r.version === chosen.value),
);
const assets = computed(
  () =>
    release.value?.assets.filter(
      (a) => (a.firmware ?? "other") === firmware.value,
    ) ?? [],
);
watch(chosen, () => {
  const first = release.value?.assets[0];
  if (!assets.value.length && first) firmware.value = first.firmware ?? "other";
});
const query = ref(""),
  device = ref(""),
  category = ref(""),
  status = ref(""),
  order = ref("new");
const categories = [
  "Electronics",
  "Radio & RF",
  "Utilities",
  "Developer Tools",
  "System",
  "Firmware",
  "Experimental",
];
const categoryNames = [
  "Электроника",
  "Радио и RF",
  "Утилиты",
  "Инструменты разработки",
  "Система",
  "Прошивки",
  "Эксперименты",
];
const statuses = [
  "Stable",
  "Release candidate",
  "Beta",
  "Experimental",
  "In development",
];
const statusNames = [
  "Стабильная",
  "Релиз-кандидат",
  "Бета",
  "Экспериментальная",
  "В разработке",
];
const localized = (set: string[], translations: string[], value: string) =>
  ru.value ? (translations[set.indexOf(value)] ?? value) : value;
const downloads = (p: typeof lab) =>
  githubRefresh.value[p.id]?.downloads ??
  (p.releases ?? []).reduce(
    (n, r) => n + r.assets.reduce((m, a) => m + a.downloads, 0),
    0,
  );
const date = (value: string | null | undefined) =>
  value
    ? new Intl.DateTimeFormat(ru.value ? "ru" : "en", {
        dateStyle: "medium",
        timeZone: "UTC",
      }).format(new Date(value))
    : "—";
const catalog = computed(() =>
  entries
    .filter(
      (p) =>
        [
          p.name,
          p.device,
          ...p.categories,
          ...p.categories.map((c) => localized(categories, categoryNames, c)),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query.value.trim().toLowerCase()) &&
        (!device.value || p.device === device.value) &&
        (!category.value || p.categories.includes(category.value)) &&
        (!status.value || p.status === status.value),
    )
    .sort((a, b) =>
      order.value === "downloads"
        ? downloads(b) - downloads(a)
        : order.value === "name"
          ? a.name.localeCompare(b.name)
          : (b.releases?.[0]?.date ?? "").localeCompare(
              a.releases?.[0]?.date ?? "",
            ),
    ),
);
const modules = [
  [
    "BoarCalc",
    "Engineering calculations and unit conversions",
    "Инженерные расчёты и преобразование единиц",
  ],
  [
    "BoarRF",
    "Sub-GHz monitoring and external broadcast FM with RDA5807M",
    "Мониторинг Sub-GHz и вещательное FM с модулем RDA5807M",
  ],
  [
    "BoarScan",
    "Scan presets, favorites or a hardware band",
    "Сканирование пресетов, избранного или аппаратного диапазона",
  ],
  [
    "BoarLog",
    "Manual and automatic RSSI records on microSD",
    "Ручная и автоматическая запись RSSI на microSD",
  ],
  [
    "BoarMemory",
    "Recall up to eight channels with bandwidth settings",
    "Хранение до восьми каналов с настройками полосы",
  ],
  [
    "BoarBook",
    "Electronics formulas and Sub-GHz notes",
    "Формулы электроники и заметки по Sub-GHz",
  ],
  [
    "BoarGPIO",
    "DC voltage measurement on ADC-capable pins",
    "Измерение постоянного напряжения на выводах АЦП",
  ],
];
const terminal = ref<HTMLDialogElement>(),
  command = ref(""),
  output = ref("");
const konami = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];
let index = 0;
function keyboard(e: KeyboardEvent) {
  if (
    (e.target as HTMLElement | null)?.closest(
      "input, textarea, select, [contenteditable]",
    )
  )
    return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  index = key === konami[index] ? index + 1 : Number(key === konami[0]);
  if (index === konami.length) {
    index = 0;
    mascotEvent("update");
    terminal.value?.showModal();
  }
}
function run() {
  const commands: Record<string, string> = {
    help: "help · about · whoami · oink",
    about: "WildBoar Hub · Born to explore",
    whoami: t("Explorer", "Исследователь"),
    oink: t("Oink!", "Хрю!"),
  };
  output.value = Object.hasOwn(commands, command.value.trim())
    ? commands[command.value.trim()]
    : t("Unknown command. Try help.", "Неизвестная команда. Введи help.");
  command.value = "";
}
function offline() {
  mascotEvent("offline");
}
function releaseCheck() {
  try {
    const previous = localStorage.getItem("wb-last-release");
    if (previous && latest && previous !== latest.version)
      requestAnimationFrame(() => mascotEvent("update"));
    if (latest) localStorage.setItem("wb-last-release", latest.version);
  } catch {
    /* Storage may be disabled. */
  }
}
async function celebratePublication() {
  if (!listing || kind.value !== "home") return;
  const key = "wb-catalog-celebration:" + listing.published;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // The animation can still run with browser storage disabled.
  }
  await nextTick();
  mascotEvent("catalog");
}
watch(kind, celebratePublication);
onMounted(() => {
  void celebratePublication();
  window.addEventListener("keydown", keyboard);
  window.addEventListener("offline", offline);
  releaseCheck();
  try {
    const cached = JSON.parse(sessionStorage.getItem(cacheKey) ?? "null");
    if (cached && Date.now() - Date.parse(cached.at) < 900_000) {
      githubRefresh.value = cached.stats;
      refreshAt.value = cached.at;
    }
  } catch {
    /* Invalid or disabled cache. */
  }
});
onUnmounted(() => {
  window.removeEventListener("keydown", keyboard);
  window.removeEventListener("offline", offline);
});
</script>

<template>
  <main id="portal-main" class="portal">
    <template v-if="kind === 'home'">
      <section class="hero">
        <div>
          <p class="kicker">
            <span></span
            >{{
              t(
                "Independent open-source ecosystem",
                "Независимая экосистема с открытым кодом",
              )
            }}
          </p>
          <h1>WildBoar<span>.</span></h1>
          <p class="tagline">Born to explore.</p>
          <p class="intro">
            {{
              t(
                "Pocket-sized engineering tools and software for Flipper devices. One ecosystem. Endless exploration.",
                "Карманные инженерные инструменты и программы для устройств Flipper. Одна экосистема. Бесконечное поле для исследований.",
              )
            }}
          </p>
          <div class="actions">
            <a class="primary" :href="url('/apps/')">{{
              t("Explore apps", "Каталог приложений")
            }}</a>
            <a class="secondary" :href="url('/docs/guide')">{{
              t("Documentation", "Документация")
            }}</a>
          </div>
        </div>
        <div class="field"><WildBoarMascot :mode="mode" :ru="ru" /></div>
      </section>
      <ul
        class="hub-counts"
        :aria-label="t('WildBoar Hub activity', 'Активность WildBoar Hub')"
      >
        <li>
          <strong>{{
            entries
              .reduce((total, project) => total + downloads(project), 0)
              .toLocaleString(lang)
          }}</strong>
          {{ t("GitHub FAP downloads", "загрузок FAP с GitHub") }}
        </li>
        <li>
          <strong>{{
            entries
              .reduce((total, project) => total + (starCount(project) ?? 0), 0)
              .toLocaleString(lang)
          }}</strong>
          {{ t("GitHub stars", "звёзд GitHub") }}
        </li>
        <li>
          <img
            v-if="siteViewBadge"
            v-show="loadedBadge === siteViewBadge"
            class="site-view-badge"
            :src="siteViewBadge"
            :alt="t('Site views', 'Просмотры сайта')"
            height="20"
            referrerpolicy="no-referrer"
            @load="loadedBadge = siteViewBadge"
            @error="loadedBadge = ''"
          />
          <template v-if="!siteViewBadge || loadedBadge !== siteViewBadge">
            <strong>{{ viewSnapshot.total.toLocaleString(lang) }}</strong>
            {{ t("site views", "просмотров сайта") }}
          </template>
        </li>
      </ul>
      <section class="section">
        <div class="section-head">
          <h2>{{ t("Featured projects", "Проекты") }}</h2>
          <a :href="url('/apps/')">{{ t("All apps", "Все приложения") }}</a>
        </div>
        <div class="grid">
          <article class="panel project-card">
            <div class="card-label">
              <img
                :src="withBase('/media/mark.png')"
                width="40"
                height="40"
                alt=""
              /><span>Flipper Zero</span
              ><span v-if="listing" class="chip">{{
                t(
                  "Available in Flipper Apps Catalog",
                  "В каталоге приложений Flipper",
                )
              }}</span>
            </div>
            <h3>WildBoar Lab</h3>
            <p>
              {{
                t(
                  "A pocket lab for electronics, receive-only Sub-GHz monitoring, and GPIO measurements.",
                  "Карманная лаборатория для электроники, приёма Sub-GHz и измерений GPIO.",
                )
              }}
            </p>
            <div class="actions">
              <a v-if="listing" class="primary" :href="listing.url">{{
                t("Install via Flipper App", "Установить через Flipper App")
              }}</a>
              <a
                class="secondary"
                :href="url('/apps/wildboar-lab#downloads')"
                >{{ t("Installation options", "Варианты установки") }}</a
              >
            </div>
          </article>
          <article class="panel project-card">
            <div class="card-label">
              <img
                :src="withBase('/media/wildboar-link-network.png')"
                width="40"
                height="40"
                alt=""
              />
              <span>Flipper Zero</span>
              <span class="chip">{{ link.localVersion }}</span>
            </div>
            <h3>WildBoar Link</h3>
            <p>
              {{
                t(
                  "Wi-Fi, BLE and network diagnostics with ESP32-S3.",
                  "Wi-Fi, BLE и диагностика сети с ESP32-S3.",
                )
              }}
            </p>
            <a class="secondary" :href="url('/apps/wildboar-link#downloads')">{{
              t("Get WildBoar Link", "Скачать WildBoar Link")
            }}</a>
          </article>
          <article class="panel project-card">
            <div class="card-label">
              <span class="terminal-mark" aria-hidden="true">&gt;_</span
              ><span>Flipper One</span
              ><span class="chip">{{ t("Planned", "В планах") }}</span>
            </div>
            <h3>WildBoar OS</h3>
            <p>
              {{
                t(
                  "A proposed software environment for Flipper One. Born to root.",
                  "Концепция программной среды для Flipper One. Born to root.",
                )
              }}
            </p>
            <a class="secondary" :href="url('/wildboar-os')">{{
              t("Read the concept", "Читать концепцию")
            }}</a>
          </article>
        </div>
      </section>
      <section class="section grid">
        <div>
          <h2>{{ t("Latest updates", "Обновления") }}</h2>
          <ul class="updates">
            <li v-if="listing">
              <a :href="listing.url">{{
                t(
                  "WildBoar Lab is now in Flipper Apps Catalog",
                  "WildBoar Lab вышел в каталоге приложений Flipper",
                )
              }}</a>
              <time :datetime="listing.published">{{
                date(listing.published)
              }}</time>
            </li>
            <li v-for="r in recentReleases" :key="r.url">
              <a :href="r.url">{{ r.project }} {{ r.version }}</a
              ><span>{{ date(r.date) }}</span>
            </li>
          </ul>
          <p class="muted">
            {{ t("Data updated", "Данные обновлены") }}
            {{ date(snapshot.updated) }} ·
            {{ t("Last code push", "Последнее обновление кода") }}
            {{ date(lastPush) }}
          </p>
          <button
            class="secondary"
            type="button"
            :disabled="refreshing || !!refreshAt"
            @click="refreshStatistics"
          >
            {{
              refreshing
                ? t("Refreshing…", "Обновляю…")
                : t("Refresh GitHub stats", "Обновить статистику GitHub")
            }}
          </button>
          <p v-if="refreshFailed" class="muted" role="status">
            {{
              t(
                "Some GitHub statistics could not be refreshed.",
                "Часть статистики GitHub не удалось обновить.",
              )
            }}
          </p>
          <p v-else-if="refreshAt" class="muted" role="status">
            {{
              t("GitHub statistics refreshed", "Статистика GitHub обновлена")
            }}
            {{ date(refreshAt) }}
          </p>
        </div>
        <div>
          <h2>{{ t("Open by design", "Открытая разработка") }}</h2>
          <p class="intro">
            {{
              t(
                "We build practical tools for exploring hardware and signals. Read the source, report what you find, and help improve the next release.",
                "Мы создаём инструменты для исследования устройств и сигналов. Изучай исходники, сообщай о проблемах и помогай улучшать следующие релизы.",
              )
            }}
          </p>
          <a :href="org">GitHub</a>
        </div>
      </section>
    </template>
    <template v-else>
      <header class="page-heading">
        <div>
          <p class="kicker">
            <span></span
            >{{
              kind === "lab" || kind === "link"
                ? "FLIPPER ZERO"
                : kind === "os"
                  ? "FLIPPER ONE"
                  : "WILDBOAR HUB"
            }}
          </p>
          <h1>
            {{
              kind === "catalog"
                ? t("App Catalog", "Каталог приложений")
                : kind === "lab"
                  ? "WildBoar Lab"
                  : kind === "link"
                    ? "WildBoar Link"
                    : kind === "os"
                      ? "WildBoar OS"
                      : "404"
            }}
          </h1>
          <p v-if="kind === 'link'" class="chip">
            {{ t("Version", "Версия") }} {{ link.localVersion }}
          </p>
          <p class="intro">
            {{
              kind === "catalog"
                ? t(
                    "Browse open-source tools for Flipper devices.",
                    "Открытые приложения для устройств Flipper.",
                  )
                : kind === "lab"
                  ? t(
                      "Electronics and receive-only Sub-GHz tools for Flipper Zero.",
                      "Инструменты электроники и приёма Sub-GHz для Flipper Zero.",
                    )
                  : kind === "link"
                    ? t(
                        "Wi-Fi, Bluetooth LE and network diagnostics for Flipper Zero with an ESP32-S3 module.",
                        "Wi-Fi, Bluetooth LE и диагностика сети на Flipper Zero с модулем ESP32-S3.",
                      )
                    : kind === "os"
                      ? "Born to root."
                      : t(
                          "This page went off the trail.",
                          "Эта страница потерялась.",
                        )
            }}
          </p>
        </div>
        <div class="small-field"><WildBoarMascot :mode="mode" :ru="ru" /></div>
      </header>
      <template v-if="kind === 'catalog'">
        <div class="filters panel">
          <label
            >{{ t("Search", "Поиск")
            }}<input
              v-model="query"
              type="search"
              :placeholder="t('Name or category', 'Название или категория')"
          /></label>
          <label
            >{{ t("Device", "Устройство")
            }}<select v-model="device">
              <option value="">{{ t("All devices", "Все устройства") }}</option>
              <option>Flipper Zero</option>
              <option>Flipper One</option>
            </select></label
          >
          <label
            >{{ t("Category", "Категория")
            }}<select v-model="category">
              <option value="">
                {{ t("All categories", "Все категории") }}
              </option>
              <option v-for="c in categories" :key="c" :value="c">
                {{ localized(categories, categoryNames, c) }}
              </option>
            </select></label
          >
          <label
            >{{ t("Status", "Статус")
            }}<select v-model="status">
              <option value="">{{ t("All statuses", "Все статусы") }}</option>
              <option v-for="s in statuses" :key="s" :value="s">
                {{ localized(statuses, statusNames, s) }}
              </option>
            </select></label
          >
          <label
            >{{ t("Sort by", "Сортировка")
            }}<select v-model="order">
              <option value="new">
                {{ t("Newest release", "Последний релиз") }}
              </option>
              <option value="downloads">
                {{ t("Downloads", "Загрузки") }}
              </option>
              <option value="name">{{ t("Name", "Название") }}</option>
            </select></label
          >
        </div>
        <p v-if="!catalog.length" role="status">
          {{ t("No matching apps.", "Нет подходящих приложений.") }}
        </p>
        <div class="grid">
          <article v-for="p in catalog" :key="p.id" class="panel project-card">
            <div class="card-label">
              <img
                :src="withBase(p.icon)"
                width="40"
                height="40"
                alt=""
              /><span>{{ p.device }}</span
              ><span class="chip">{{
                localized(statuses, statusNames, p.status)
              }}</span>
            </div>
            <h2>
              <a :href="url('/apps/' + p.id)">{{ p.name }}</a>
            </h2>
            <p>
              {{ t(p.description.en, p.description.ru) }}
            </p>
            <p v-if="p.flipperCatalog" class="catalog-badge">
              {{
                t(
                  "Available in Flipper Apps Catalog",
                  "В каталоге приложений Flipper",
                )
              }}
              · {{ p.flipperCatalog.version }}
            </p>
            <a
              v-if="p.flipperCatalog"
              class="primary"
              :href="p.flipperCatalog.url"
            >
              {{ t("Install via Flipper App", "Установить через Flipper App") }}
            </a>
            <AppScreens
              :screens="p.screens"
              :app-href="url('/apps/' + p.id)"
              :ru="ru"
            />
            <p v-if="p.localVersion">
              {{ t("Version", "Версия") }} {{ p.localVersion }}
            </p>
            <p v-else>
              GitHub {{ p.releases?.find((r) => !r.beta)?.version }} ·
              {{ date(p.releases?.find((r) => !r.beta)?.date) }}
            </p>
            <p v-if="p.repo">
              {{ downloads(p) }}
              {{ t("GitHub FAP downloads", "загрузок FAP с GitHub") }} ·
              {{ starCount(p) ?? "—" }} {{ t("stars", "звёзд") }}
            </p>
            <p class="muted">
              {{
                p.categories
                  .map((c) => localized(categories, categoryNames, c))
                  .join(" · ")
              }}<br />{{
                [
                  ...new Set(
                    p.releases?.flatMap((r) =>
                      r.assets.map((a) => a.firmware).filter(Boolean),
                    ) ?? [],
                  ),
                ]
                  .map((f) =>
                    f === "official"
                      ? "Official Firmware"
                      : "Momentum Firmware",
                  )
                  .join(" · ")
              }}
            </p>
          </article>
        </div>
      </template>
      <LinkPage v-else-if="kind === 'link'" :ru="ru" />
      <template v-else-if="kind === 'lab'">
        <section v-if="listing" id="downloads" class="panel">
          <p class="catalog-badge">
            {{
              t(
                "Available in Flipper Apps Catalog",
                "В каталоге приложений Flipper",
              )
            }}
          </p>
          <h2>{{ t("Install WildBoar Lab", "Установка WildBoar Lab") }}</h2>
          <p>
            {{ t("Flipper Apps Catalog", "Каталог Flipper") }}
            {{ listing.version }} · GitHub {{ latest?.version ?? "—" }}
          </p>
          <div class="actions">
            <a class="primary" :href="listing.url">{{
              t("Install via Flipper App", "Установить через Flipper App")
            }}</a>
            <a
              class="secondary"
              :href="url('/docs/installation#flipper-mobile')"
              >{{ t("Mobile installation guide", "Установка с телефона") }}</a
            >
          </div>
        </section>
        <div class="actions">
          <a :href="lab.url">{{ t("Source", "Исходники") }}</a>
          <a :href="lab.url + '/issues'">{{
            t("Issues", "Сообщить об ошибке")
          }}</a>
          <a :href="lab.url + '/blob/main/LICENSE'">MIT</a>
        </div>
        <section class="section">
          <h2>{{ t("On Flipper Zero", "На Flipper Zero") }}</h2>
          <div class="grid">
            <a
              v-for="screen in ['calc', 'scan']"
              :key="screen"
              :href="withBase('/media/wildboar-lab-' + screen + '.png')"
              ><img
                class="screen"
                :src="withBase('/media/wildboar-lab-' + screen + '.png')"
                loading="lazy"
                width="512"
                height="256"
                :alt="screen === 'calc' ? 'BoarCalc' : 'BoarScan'"
            /></a>
          </div>
        </section>
        <section
          :id="listing ? 'alternative-downloads' : 'downloads'"
          class="section panel"
        >
          <h2>{{ t("Alternative downloads", "Другие способы установки") }}</h2>
          <p>
            <a :href="lab.url + '/releases'">GitHub Releases</a> ·
            {{ t("Latest", "Последняя версия") }} {{ latest?.version ?? "—" }}
          </p>
          <p>
            {{
              t(
                "Choose the build for the exact firmware version installed on your Flipper Zero.",
                "Выбери сборку для точной версии прошивки, установленной на твоём Flipper Zero.",
              )
            }}
          </p>
          <div class="filters">
            <label
              >{{ t("Version", "Версия")
              }}<select v-model="chosen">
                <option
                  v-for="r in releases"
                  :key="r.version"
                  :value="r.version"
                >
                  {{ r.version }}{{ r.beta ? " · beta" : "" }}
                </option>
              </select></label
            >
            <label
              >{{ t("Firmware", "Прошивка")
              }}<select v-model="firmware">
                <option value="official">Official Firmware</option>
                <option value="momentum">Momentum Firmware</option>
                <option
                  v-if="release?.assets.some((a) => !a.firmware)"
                  value="other"
                >
                  {{ t("Unverified", "Не проверено") }}
                </option>
              </select></label
            >
          </div>
          <UsbInstall
            v-if="
              release?.assets.some(
                (asset) => asset.firmware && asset.api && asset.sha,
              )
            "
            :key="chosen"
            :assets="release.assets"
            :ru="ru"
          />
          <p v-if="!assets.length">
            {{
              t(
                "No files for this selection.",
                "Для выбранной версии нет файлов этой прошивки.",
              )
            }}
          </p>
          <article v-for="a in assets" :key="a.name" class="asset">
            <h3>{{ a.name }}</h3>
            <p>
              {{ a.target ?? "—" }} · API {{ a.api ?? "—" }} ·
              {{ (a.size / 1024).toFixed(1) }} KiB · {{ date(release?.date) }} ·
              {{ a.downloads }} {{ t("downloads", "загрузок") }}
            </p>
            <p class="checksum">
              SHA-256 <code>{{ a.sha ?? t("Unavailable", "Недоступна") }}</code>
            </p>
            <div class="actions">
              <a
                v-if="a.firmware"
                class="secondary"
                :href="a.url"
                @click="mascotEvent('download')"
                >{{ t("Download FAP", "Скачать FAP") }}</a
              >
            </div>
          </article>
          <p class="muted">
            {{ t("Data updated", "Данные обновлены") }}
            {{ date(snapshot.updated) }} ·
            <a v-if="release" :href="release.url">{{
              t("Release notes", "Описание релиза")
            }}</a>
          </p>
        </section>
        <section class="section">
          <h2>{{ t("Seven modules", "Семь модулей") }}</h2>
          <div class="grid">
            <article
              v-for="[name, en, local] in modules"
              :key="name"
              class="panel"
            >
              <h3>{{ name }}</h3>
              <p>{{ t(en, local) }}</p>
            </article>
          </div>
          <div class="actions">
            <a
              :href="
                url(
                  '/docs/projects/wildboar-lab/readme#broadcast-fm-with-an-external-receiver',
                )
              "
              >{{ t("External FM setup", "Подключение FM-приёмника") }}</a
            >
            <a :href="url('/docs/projects/wildboar-lab/readme')">{{
              t("Project README", "README проекта")
            }}</a>
            <a :href="url('/docs/modules')">{{
              t("Module guides", "Руководства по модулям")
            }}</a><a :href="url('/docs/projects/wildboar-lab/changelog')">{{
              t("Changelog", "История версий")
            }}</a>
          </div>
        </section>
      </template>
      <template v-else-if="kind === 'os'">
        <section class="section panel">
          <p class="chip">{{ t("Planned", "В планах") }}</p>
          <h2>
            {{
              t(
                "A software environment for Flipper One",
                "Программная среда для Flipper One",
              )
            }}
          </h2>
          <p>
            {{
              t(
                "WildBoar OS is a concept for a modular environment for portable development and hardware experiments.",
                "WildBoar OS — концепция модульной среды для разработки и экспериментов с оборудованием.",
              )
            }}
          </p>
          <p>
            {{
              t(
                "Proposed layers include a Linux-based userspace, hardware adapters and replaceable tools. Boot, drivers, distribution and device APIs need verification on hardware.",
                "В планах пользовательская среда на базе Linux, адаптеры оборудования и отдельные инструменты. Загрузку, драйверы, распространение и API нужно проверить на устройстве.",
              )
            }}
          </p>
        </section>
        <section class="section">
          <h2>{{ t("Roadmap", "Дорожная карта") }}</h2>
          <ol class="roadmap">
            <li>
              {{
                t(
                  "Verify the device, SDK, and boot process.",
                  "Проверить устройство, SDK и процесс загрузки.",
                )
              }}
            </li>
            <li>
              {{
                t(
                  "Prototype the command-line tools and hardware adapters.",
                  "Собрать прототип консольных инструментов и адаптеров.",
                )
              }}
            </li>
            <li>
              {{
                t(
                  "Document verified workflows and assess distribution options.",
                  "Описать проверенные сценарии и оценить способы распространения.",
                )
              }}
            </li>
          </ol>
        </section>
      </template>
      <a v-else class="primary" :href="url('/')">{{
        t("Back to WildBoar Hub", "На главную WildBoar Hub")
      }}</a>
    </template>
    <dialog ref="terminal" class="panel terminal">
      <form method="dialog">
        <button class="secondary">{{ t("Close", "Закрыть") }}</button>
      </form>
      <h2>WildBoar shell</h2>
      <p>{{ output || t("Type help", "Введи help") }}</p>
      <form @submit.prevent="run">
        <label
          >&gt;
          <input
            v-model="command"
            :aria-label="t('Command', 'Команда')"
            autocomplete="off"
        /></label>
      </form>
    </dialog>
  </main>
</template>
