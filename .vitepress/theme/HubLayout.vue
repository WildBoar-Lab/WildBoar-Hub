<script setup lang="ts">
import { computed, onMounted, watch } from "vue";
import { useData, useRoute, withBase } from "vitepress";
import DefaultTheme from "vitepress/theme";
import Portal from "./HubPortal.vue";
import { setSiteView, siteViewBadge } from "./site-views";
import WildBoarMascot from "./WildBoarMascot.vue";
const { lang, frontmatter, page, isDark } = useData();
const route = useRoute();
const path = computed(() => "/" + route.path.slice(withBase("/").length));
const ru = computed(() => lang.value === "ru" || path.value.startsWith("/ru/"));
const prefix = computed(() => (ru.value ? "/ru" : ""));
const alternate = computed(() =>
  page.value.isNotFound
    ? ru.value
      ? "/"
      : "/ru/"
    : ru.value
      ? path.value.slice(3) || "/"
      : "/ru" + path.value,
);
const portal = computed(
  () => !!frontmatter.value.portal || page.value.isNotFound,
);
onMounted(() => {
  watch(
    () => route.path,
    (path) => setSiteView(path, page.value.isNotFound === true),
    { immediate: true, flush: "post" },
  );
});
</script>
<template>
  <img
    v-if="siteViewBadge && frontmatter.portal !== 'home'"
    :src="siteViewBadge"
    alt=""
    width="1"
    height="1"
    hidden
    referrerpolicy="no-referrer"
  />
  <template v-if="portal">
    <a class="skip" href="#portal-main">{{
      ru ? "К содержимому" : "Skip to content"
    }}</a>
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" :href="withBase(prefix + '/')"
          >WildBoar<span class="accent">.</span>&nbsp;Hub</a
        >
        <nav :aria-label="ru ? 'Главное меню' : 'Main navigation'">
          <a
            :href="withBase(prefix + '/apps/')"
            :aria-current="route.path.includes('/apps') ? 'page' : undefined"
            >{{ ru ? "Каталог" : "Apps" }}</a
          >
          <a :href="withBase(prefix + '/docs/guide')">{{
            ru ? "Документация" : "Docs"
          }}</a>
          <a :href="withBase(prefix + '/wildboar-os')">WildBoar OS</a>
        </nav>
        <div class="header-tools">
          <a
            :href="withBase(alternate)"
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
