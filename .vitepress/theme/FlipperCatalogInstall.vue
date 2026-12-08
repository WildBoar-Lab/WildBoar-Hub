<script setup lang="ts">
import { computed, onMounted, ref } from "vue";

const props = defineProps<{ url: string; ru: boolean }>();
const platform = ref<"android" | "ios">();

onMounted(() => {
  const { userAgent, maxTouchPoints } = navigator;
  if (/Android/i.test(userAgent)) platform.value = "android";
  else if (
    /iPhone|iPad|iPod/i.test(userAgent) ||
    (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)
  )
    platform.value = "ios";
});

const installUrl = computed(() => {
  if (!platform.value) return props.url;

  const listing = new URL(props.url);
  if (
    listing.origin !== "https://lab.flipper.net" ||
    !/^\/apps\/[a-z0-9_-]+$/i.test(listing.pathname)
  )
    return props.url;

  const target = listing.host + listing.pathname;
  if (platform.value === "ios") return "flipper://" + target;

  return (
    "intent://" +
    target +
    "#Intent;scheme=https;package=com.flipperdevices.app;S.browser_fallback_url=" +
    encodeURIComponent(props.url) +
    ";end"
  );
});
</script>

<template>
  <a class="primary" :href="installUrl">
    {{ ru ? "Установить через Flipper App" : "Install via Flipper App" }}
  </a>
  <a v-if="installUrl !== url" class="secondary" :href="url">
    {{ ru ? "Открыть в браузере" : "Open in browser" }}
  </a>
</template>
