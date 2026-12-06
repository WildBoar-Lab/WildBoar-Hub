<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import {
  installViaUsb,
  type FlipperPort,
  type ReleaseAsset,
  type DeviceFirmware,
  type InstallState,
} from "./flipper-usb";

const props = defineProps<{ assets: ReleaseAsset[]; ru: boolean; app?: "link" | "lab" }>();
type Serial = {
  requestPort(options: {
    filters: { usbVendorId: number; usbProductId: number }[];
  }): Promise<FlipperPort>;
};
const appName = props.app === "link" ? "WildBoar Link" : "WildBoar Lab";
const supported = ref(false);
const active = ref(false);
const percent = ref(0);
const stage = ref<InstallState>();
const error = ref("");
const firmware = ref<DeviceFirmware>();
const selected = ref<ReleaseAsset>();
const awaitingConfirmation = ref(false);
let disposed = false;
let resolveConfirmation: ((value: boolean) => void) | undefined;
function respond(accepted: boolean) {
  awaitingConfirmation.value = false;
  const resolve = resolveConfirmation;
  resolveConfirmation = undefined;
  resolve?.(accepted);
  if (!accepted) stage.value = undefined;
}
onUnmounted(() => {
  disposed = true;
  respond(false);
});
const dialog = ref<HTMLDialogElement>();
const t = (en: string, ru: string) => (props.ru ? ru : en);
const status = () =>
  ({
    fetching: t("Checking the release file…", "Проверяю файл релиза…"),
    connecting: t("Connecting to Flipper Zero…", "Подключаюсь к Flipper Zero…"),
    checking: t("Checking firmware…", "Проверяю прошивку…"),
    writing: t(
      "Transferring the app to microSD…",
      "Записываю приложение на microSD…",
    ),
    verifying: t(
      "Verifying the installed file…",
      "Проверяю установленный файл…",
    ),
    done: t(
      `Installed. On Flipper Zero, open Apps → Tools → ${appName}.`,
      `Установлено. На Flipper Zero открой Apps → Tools → ${appName}.`,
    ),
  })[stage.value ?? "fetching"];

function closeOnEscape(event: Event) {
  if (!active.value) return;
  event.preventDefault();
  if (awaitingConfirmation.value) respond(false);
}

onMounted(() => {
  supported.value = window.isSecureContext && "serial" in navigator;
});

async function start() {
  if (!supported.value || active.value) return;
  active.value = true;
  const assets = [...props.assets];
  firmware.value = undefined;
  selected.value = undefined;
  stage.value = undefined;
  error.value = "";
  percent.value = 0;
  try {
    const port = await (
      navigator as Navigator & { serial: Serial }
    ).serial.requestPort({
      filters: [{ usbVendorId: 0x0483, usbProductId: 0x5740 }],
    });
    await installViaUsb(
      port,
      assets,
      (next, amount = 0) => {
        stage.value = next;
        percent.value = amount;
      },
      async (device, asset) => {
        if (disposed) return false;
        firmware.value = device;
        selected.value = asset;
        if (!asset) return false;
        return new Promise((resolve) => {
          resolveConfirmation = resolve;
          awaitingConfirmation.value = true;
        });
      },
      props.app,
    );
  } catch (failure) {
    const detail = failure instanceof Error ? failure.message : "";
    if (failure instanceof DOMException && failure.name === "NotFoundError") {
      error.value = t("No device selected.", "Устройство не выбрано.");
    } else if (detail === "firmware") {
      error.value = t(
        "This release has no build for the detected firmware and API.",
        "В этом релизе нет сборки для обнаруженной прошивки и версии API.",
      );
    } else if (detail === "file") {
      error.value = t(
        "This release file is unavailable or failed its checksum. Use Download FAP to install manually.",
        "Файл недоступен или не прошёл проверку. Воспользуйся обычной загрузкой.",
      );
    } else if (detail.startsWith("backup:")) {
      error.value =
        t(
          "Installation interrupted. Your previous app was backed up to ",
          "Установка прервана. Предыдущая версия сохранена в ",
        ) + detail.slice(7);
    } else {
      error.value = t(
        "Installation failed. Check the USB cable and microSD, close qFlipper, return to the Flipper home screen and try again.",
        "Установка прервана. Проверь USB и microSD, закрой qFlipper, вернись на главный экран Flipper и повтори.",
      );
    }
  } finally {
    active.value = false;
  }
}
</script>
<template>
  <button
    v-if="supported || app === 'link'"
    :class="app === 'link' ? 'primary' : 'secondary'"
    type="button"
    :disabled="!supported"
    @click="dialog?.showModal()"
  >
    {{
      app === "link"
        ? t("Install on Flipper via USB", "Установить на Flipper по USB")
        : t("Install via USB", "Установить через USB")
    }}
  </button>
  <p v-else class="muted">
    {{
      t(
        "USB installation is available in desktop browsers with Web Serial, such as Chrome and Edge.",
        "Установка по USB доступна в настольных браузерах с Web Serial, например Chrome и Edge.",
      )
    }}
  </p>
  <dialog
    ref="dialog"
    class="panel terminal usb-dialog"
    @cancel="closeOnEscape"
  >
    <h3>{{ t("Install", "Установка") }} {{ appName }}</h3>
    <p v-if="firmware">
      {{ t("Detected firmware", "Обнаруженная прошивка") }}
      <strong>{{
        firmware.family === "official"
          ? "Official Firmware"
          : firmware.family === "momentum"
            ? "Momentum"
            : firmware.origin || t("Unknown", "Неизвестна")
      }}</strong>
      {{ firmware.version
      }}<template v-if="firmware.api"> · API {{ firmware.api }}</template>
    </p>
    <p v-if="selected">
      <code>{{ selected.name }}</code>
    </p>
    <p>
      {{
        t(
          "Connect Flipper Zero with a USB data cable, close qFlipper and leave the device on its home screen. This replaces the app on your microSD. Your settings and logs stay on the card.",
          "Подключи Flipper Zero кабелем с передачей данных, закрой qFlipper и оставь устройство на главном экране. Установка заменит приложение на microSD и сохранит настройки и журналы.",
        )
      }}
    </p>
    <p v-if="stage && !error && !awaitingConfirmation" role="status">
      {{ status() }}
    </p>
    <progress
      v-if="active && stage === 'writing'"
      :value="percent"
      max="100"
      :aria-label="t('Transfer progress', 'Ход передачи')"
    ></progress>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="awaitingConfirmation">
      {{ t("Does this match your device?", "Это прошивка твоего Flipper?") }}
    </p>
    <div class="actions">
      <button
        v-if="awaitingConfirmation"
        type="button"
        class="primary"
        @click="respond(true)"
      >
        {{ t("Yes, install", "Да, установить") }}
      </button>
      <button
        v-if="awaitingConfirmation"
        type="button"
        class="secondary"
        @click="respond(false)"
      >
        {{ t("Cancel", "Отмена") }}
      </button>
      <button
        v-if="stage !== 'done' && !awaitingConfirmation"
        type="button"
        class="primary"
        :disabled="active"
        @click="start"
      >
        {{ t("Select Flipper Zero", "Выбрать Flipper Zero") }}
      </button>
      <button
        v-if="!awaitingConfirmation"
        type="button"
        class="secondary"
        :disabled="active"
        @click="dialog?.close()"
      >
        {{ t("Close", "Закрыть") }}
      </button>
    </div>
  </dialog>
</template>
