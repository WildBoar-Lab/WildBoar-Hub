import { defineConfig } from "vitepress";
import projects from "../data/projects.json";
import site from "../data/site.json";
const { origin, base } = site;
const docs = (ru: boolean) =>
  [
    ["guide", "Getting started", "Начало работы"],
    ["installation", "Installation", "Установка"],
    ["compatibility", "Firmware compatibility", "Совместимость"],
    ["modules", "Module guides", "Модули"],
    ["troubleshooting", "Troubleshooting & FAQ", "Ошибки и вопросы"],
    ["development", "Development & contributing", "Разработка и вклад"],
    ["wildboar-os", "WildBoar OS", "WildBoar OS"],
  ].map(([id, en, local]) => ({
    text: ru ? local : en,
    link: (ru ? "/ru" : "") + "/docs/" + id,
  }));
const sidebar = (ru: boolean) => {
  const prefix = ru ? "/ru" : "";
  return {
    [prefix + "/docs/"]: [
      { text: ru ? "Руководства портала" : "Hub guides", items: docs(ru) },
      ...projects
        .filter((project) => project.docs)
        .map((project) => ({
          text: project.name,
          items: [
            ...(project.id === "wildboar-link"
              ? [
                  {
                    text: ru ? "Начало работы" : "Getting started",
                    link: prefix + "/docs/wildboar-link",
                  },
                ]
              : []),
            ...(project.docs?.pages ?? [])
              .filter((page) => !page.id.startsWith("catalog-"))
              .map((page) => ({
                text: ru ? page.ru : page.title,
                link: prefix + "/docs/projects/" + project.id + "/" + page.id,
              })),
          ],
        })),
    ],
  };
};
export default defineConfig({
  title: "WildBoar Hub",
  description: "Open-source engineering tools for Flipper devices.",
  base,
  cleanUrls: true,
  srcExclude: ["README.md"],
  appearance: "dark",
  sitemap: {
    hostname: origin,
    transformItems: (items) =>
      items.map((item) => ({
        ...item,
        url: base + item.url.replace(/^\//, ""),
        links: item.links?.map((link) => ({
          ...link,
          url: new URL(
            base + new URL(link.url, origin).pathname.replace(/^\//, ""),
            origin,
          ).href,
        })),
      })),
  },
  head: [
    [
      "link",
      {
        rel: "icon",
        href: base + "media/github-avatar.png",
        type: "image/png",
      },
    ],
    ["meta", { property: "og:site_name", content: "WildBoar Hub" }],
    [
      "meta",
      { property: "og:image", content: origin + base + "media/social.png" },
    ],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
  ],
  transformHead({ pageData }) {
    const url =
      origin +
      base +
      pageData.relativePath
        .replace(/(^|\/)index\.md$/, "$1")
        .replace(/\.md$/, "");
    return [
      ["link", { rel: "canonical", href: url }],
      ["meta", { property: "og:url", content: url }],
      [
        "meta",
        { property: "og:title", content: pageData.title || "WildBoar Hub" },
      ],
      [
        "meta",
        {
          property: "og:description",
          content:
            pageData.description ||
            "Open-source engineering tools for Flipper devices.",
        },
      ],
    ];
  },
  locales: {
    root: {
      label: "English",
      lang: "en",
      themeConfig: {
        sidebar: sidebar(false),
        nav: [
          { text: "Apps", link: "/apps/" },
          { text: "WildBoar OS", link: "/wildboar-os" },
        ],
      },
    },
    ru: {
      label: "Русский",
      lang: "ru",
      description: "Открытые инженерные инструменты для устройств Flipper.",
      themeConfig: {
        sidebar: sidebar(true),
        nav: [
          { text: "Каталог", link: "/ru/apps/" },
          { text: "WildBoar OS", link: "/ru/wildboar-os" },
        ],
        outline: { label: "На этой странице" },
        docFooter: { prev: "Назад", next: "Далее" },
        sidebarMenuLabel: "Разделы",
        returnToTopLabel: "Наверх",
        skipToContentLabel: "К содержимому",
        darkModeSwitchLabel: "Оформление",
        langMenuLabel: "Язык",
      },
    },
  },
  themeConfig: {
    socialLinks: [{ icon: "github", link: "https://github.com/WildBoar-Lab" }],
    search: {
      provider: "local",
      options: {
        locales: {
          ru: {
            translations: {
              button: { buttonText: "Поиск" },
              modal: {
                noResultsText: "Ничего не найдено",
                displayDetails: "Подробности",
                resetButtonTitle: "Очистить поиск",
                footer: {
                  selectText: "выбрать",
                  navigateText: "перейти",
                  closeText: "закрыть",
                },
              },
            },
          },
        },
      },
    },
  },
});
