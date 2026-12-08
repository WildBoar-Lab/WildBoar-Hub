<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { dialogues, type State } from "./MascotDialogues";
import { MascotStateMachine } from "./MascotStateMachine";
import { mascotBus } from "./MascotEventBus";
import SpeechBubble from "./SpeechBubble.vue";
const props = defineProps<{ mode: State; ru: boolean }>();
const machine = new MascotStateMachine(props.mode);
const state = ref<State>(props.mode);
const phrase = ref("");
const stage = ref<HTMLElement>();
const visible = ref(true);
const active = ref(true);
const options = ref({ mascot: true, speech: true, motion: true });
const reduced = ref(false);
const frame = ref(0);
let interval = 0,
  observer: IntersectionObserver | undefined,
  last = 0,
  activity = 0,
  taps = 0,
  expire = 0,
  catalogStarted = 0,
  nextAction = 0,
  animationTick = 0;
const idleActivities = ["curious", "thinking", "radio", "coding"] as const;
const states = Object.keys(dialogues).filter((state) => state !== "catalog");
const sprite = computed(() => {
  const index =
    states.indexOf(state.value === "catalog" ? "update" : state.value) * 4 +
    (options.value.motion && !reduced.value ? frame.value : 0);
  return (
    ((index % 8) / 7) * 100 + "% " + (Math.floor(index / 8) / 7) * 100 + "%"
  );
});
watch(
  () => props.mode,
  (mode) => {
    machine.reset(mode);
    state.value = mode;
    phrase.value = "";
  },
);
watch(
  options,
  (value) => {
    try {
      localStorage.setItem("wb-mascot", JSON.stringify(value));
    } catch {
      /* Optional persistence. */
    }
  },
  { deep: true },
);
function react(next: State, speak = true, duration = 3600) {
  if (!machine.receive(next, Date.now(), duration)) return;
  state.value = next;
  if (next === "catalog") {
    catalogStarted = Date.now();
    phrase.value = dialogues.catalog[props.ru ? 1 : 0][0];
    expire = catalogStarted + duration;
    last = catalogStarted;
  } else if (speak && Date.now() - last > 2500) {
    const lines = dialogues[next][props.ru ? 1 : 0];
    phrase.value = lines[Math.floor(Math.random() * lines.length)];
    last = Date.now();
    expire = last + 3400;
  }
}
function interact() {
  taps++;
  react(taps % 7 === 0 ? "update" : "happy");
}
const event = (e: Event) => {
  const next = (e as CustomEvent<State>).detail;
  react(next, true, next === "catalog" ? 6200 : 3600);
};
function wake() {
  activity = Date.now();
  if (state.value === "sleeping") react("wake");
}
const media = () => matchMedia("(prefers-reduced-motion: reduce)");
let preference: MediaQueryList | undefined;
function motion() {
  reduced.value = preference?.matches ?? false;
}
function visibility() {
  active.value = !document.hidden;
}
onMounted(() => {
  try {
    Object.assign(
      options.value,
      JSON.parse(localStorage.getItem("wb-mascot") ?? "{}"),
    );
  } catch {
    /* Defaults remain available. */
  }
  activity = Date.now();
  nextAction = activity + 4000;
  observer = new IntersectionObserver(([entry]) => {
    visible.value = entry.isIntersecting;
  });
  if (stage.value) observer.observe(stage.value);
  preference = media();
  motion();
  preference.addEventListener("change", motion);
  document.addEventListener("visibilitychange", visibility);
  document.addEventListener("pointerdown", wake);
  document.addEventListener("keydown", wake);
  document.addEventListener("scroll", wake, { passive: true });
  mascotBus.addEventListener("state", event);
  interval = window.setInterval(() => {
    if (!active.value || !visible.value || !options.value.mascot) return;
    const now = Date.now();
    if (now - activity > (new Date().getHours() < 6 ? 20000 : 55000))
      react("sleeping", false, 1500);
    else if (
      now >= nextAction &&
      machine.resting === "idle" &&
      machine.tick(now) === "idle"
    ) {
      const next =
        idleActivities[Math.floor(Math.random() * idleActivities.length)];
      react(next, now - last > 14000 && Math.random() < 0.4, 3100);
      nextAction = now + 7500 + Math.random() * 6000;
    }
    state.value = machine.tick(now);
    if (now > expire) phrase.value = "";
    else if (state.value === "catalog" && now - catalogStarted >= 3000) {
      phrase.value = dialogues.catalog[props.ru ? 1 : 0][1];
    }
    if (options.value.motion && !reduced.value) {
      animationTick = (animationTick + 1) % 24;
      frame.value =
        state.value === "idle"
          ? animationTick === 22
            ? 3
            : animationTick % 8 < 4
              ? 0
              : 1
          : animationTick % 4;
    }
  }, 230);
});
onUnmounted(() => {
  clearInterval(interval);
  observer?.disconnect();
  preference?.removeEventListener("change", motion);
  document.removeEventListener("visibilitychange", visibility);
  document.removeEventListener("pointerdown", wake);
  document.removeEventListener("keydown", wake);
  document.removeEventListener("scroll", wake);
  mascotBus.removeEventListener("state", event);
});
</script>
<template>
  <div ref="stage" class="mascot-stage">
    <button
      v-if="options.mascot"
      class="mascot-trigger"
      :aria-label="ru ? 'Поприветствовать кабана' : 'Greet the boar'"
      @click="interact"
      @pointerenter="react('curious', false)"
    >
      <span class="boar-sprite" :style="{ backgroundPosition: sprite }" />
    </button>
    <div
      v-if="state === 'catalog' && options.mascot && options.motion && !reduced"
      class="catalog-confetti"
      aria-hidden="true"
    >
      <i
        v-for="i in 18"
        :key="i"
        :style="{ '--piece': i, '--position': ((i * 37) % 97) + '%' }"
      />
    </div>
    <SpeechBubble
      v-if="options.mascot && options.speech && phrase"
      :phrase="phrase"
    />
    <details class="mascot-options">
      <summary>{{ ru ? "Маскот" : "Mascot" }}</summary>
      <label
        ><input v-model="options.mascot" type="checkbox" />
        {{ ru ? "Персонаж" : "Character" }}</label
      >
      <label
        ><input v-model="options.speech" type="checkbox" />
        {{ ru ? "Реплики" : "Dialogue" }}</label
      >
      <label
        ><input v-model="options.motion" type="checkbox" />
        {{ ru ? "Анимации" : "Animation" }}</label
      >
    </details>
  </div>
</template>
