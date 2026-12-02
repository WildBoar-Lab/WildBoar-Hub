<script setup lang="ts">
import { computed } from "vue";
import { useData, useRoute } from "vitepress";
import DefaultTheme from "vitepress/theme";
import Portal from "./HubPortal.vue";
import WildBoarMascot from "./WildBoarMascot.vue";
const { lang, frontmatter, page, isDark } = useData();
const route = useRoute();
const ru = computed(() => lang.value === "ru" || route.path.startsWith("/ru/"));
const prefix = computed(() => (ru.value ? "/ru" : ""));
const alternate = computed(() =>
  page.value.isNotFound
    ? ru.value
      ? "/"
      : "/ru/"
    : ru.value
      ? route.path.slice(3) || "/"
      : "/ru" + route.path,
);
const portal = computed(
  () => !!frontmatter.value.portal || page.value.isNotFound,
);
</script>
<template>
  <template v-if="portal">
    <a class="skip" href="#portal-main">{{
      ru ? "К содержимому" : "Skip to content"
    }}</a>
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" :href="prefix + '/'"
          ><img
            src="/media/hub-emblem.svg"
            width="32"
            height="32"
            alt=""
          /><span>WildBoar<span class="accent">.</span> Hub</span></a
        >
        <nav :aria-label="ru ? 'Главное меню' : 'Main navigation'">
          <a
            :href="prefix + '/apps/'"
            :aria-current="route.path.includes('/apps') ? 'page' : undefined"
            >{{ ru ? "Каталог" : "Apps" }}</a
          >
          <a :href="prefix + '/docs/guide'">{{
            ru ? "Документация" : "Docs"
          }}</a>
          <a :href="prefix + '/wildboar-os'">WildBoar OS</a>
        </nav>
        <div class="header-tools">
          <a
            :href="alternate"
            :hreflang="ru ? 'en' : 'ru'"
            :aria-label="ru ? 'Switch to English' : 'Переключить на русский'"
            >{{ ru ? "EN" : "RU" }}</a
          >
          <button
            type="button"
            :aria-label="ru ? 'Переключить тему' : 'Toggle color theme'"
            @click="isDark = !isDark"
          >
            {{ isDark ? "☼" : "☾" }}
          </button>
          <a class="external" href="https://github.com/WildBoar-Lab">GitHub</a>
        </div>
      </div>
    </header>
    <Portal />
    <footer class="site-footer">
      <div>
        <strong>WildBoar Hub</strong
        ><span>{{
          ru
            ? "Независимый проект сообщества."
            : "Independent community project."
        }}</span>
      </div>
      <a href="https://github.com/WildBoar-Lab">GitHub</a>
    </footer>
  </template>
  <DefaultTheme.Layout v-else>
    <template #doc-after
      ><div class="doc-mascot"><WildBoarMascot mode="reading" :ru="ru" /></div
    ></template>
  </DefaultTheme.Layout>
</template>
