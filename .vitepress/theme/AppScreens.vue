<script setup lang="ts">
import { computed, ref } from "vue";
import { withBase } from "vitepress";

const props = defineProps<{
  screens: { label: string; src: string }[];
  appHref: string;
  ru: boolean;
}>();
const current = ref(0);
const selected = computed(() => props.screens[current.value]);
function move(by: number) {
  current.value =
    (current.value + by + props.screens.length) % props.screens.length;
}
</script>

<template>
  <figure v-if="selected" class="app-screens">
    <a :href="appHref">
      <img
        class="screen"
        loading="lazy"
        :src="withBase(selected.src)"
        :alt="selected.label"
        width="512"
        height="256"
      />
    </a>
    <figcaption>
      <span aria-live="polite"
        >{{ selected.label }} · {{ current + 1 }}/{{ screens.length }}</span
      >
      <div v-if="screens.length > 1" class="screen-controls">
        <button
          type="button"
          :aria-label="ru ? 'Предыдущий экран' : 'Previous screen'"
          @click="move(-1)"
        >
          ‹
        </button>
        <button
          type="button"
          :aria-label="ru ? 'Следующий экран' : 'Next screen'"
          @click="move(1)"
        >
          ›
        </button>
      </div>
    </figcaption>
  </figure>
</template>
