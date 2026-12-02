<script setup lang="ts">
import { onMounted, ref } from "vue";
import {
  installViaUsb,
  type FlipperPort,
  type ReleaseAsset,
  type InstallState,
} from "./flipper-usb";

const props = defineProps<{ asset: ReleaseAsset; ru: boolean }>();
type Serial = {
  requestPort(options: {
    filters: { usbVendorId: number; usbProductId: number }[];
  }): Promise<FlipperPort>;
};
const supported = ref(false);
const active = ref(false);
const percent = ref(0);
const stage = ref<InstallState>();
const error = ref("");
const dialog = ref<HTMLDialogElement>();
const t = (en: string, ru: string) => (props.ru ? ru : en);
const status = () =>
  ({
    fetching: t("Checking the release file…", "Проверяю файл релиза…"),
    connecting: t("Connecting to Flipper Zero…", "Подключаюсь к Flipper Zero…"),
    checking: t(
      "Checking firmware and microSD…",
      "Проверяю прошивку и microSD…",
    ),
    writing: t(
      "Transferring the app to microSD…",
      "Записываю приложение на microSD…",
    ),
    verifying: t(
      "Verifying the installed file…",
      "Проверяю установленный файл…",
    ),
    done: t(
      "Installed. On Flipper Zero, open Apps → Tools → WildBoar Lab.",
      "Установлено. На Flipper Zero открой Apps → Tools → WildBoar Lab.",
    ),
  })[stage.value ?? "fetching"];

onMounted(() => {
  supported.value = window.isSecureContext && "serial" in navigator;
});

async function start() {
  if (!supported.value || active.value) return;
  active.value = true;
  const asset = { ...props.asset };
  stage.value = undefined;
  error.value = "";
  percent.value = 0;
  try {
    const port = await (
      navigator as Navigator & { serial: Serial }
    ).serial.requestPort({
      filters: [{ usbVendorId: 0x0483, usbProductId: 0x5740 }],
    });
    await installViaUsb(port, asset, (next, amount = 0) => {
      stage.value = next;
      percent.value = amount;
    });
  } catch (failure) {
    const detail = failure instanceof Error ? failure.message : "";
    if (failure instanceof DOMException && failure.name === "NotFoundError") {
      error.value = t("No device selected.", "Устройство не выбрано.");
    } else if (detail === "firmware") {
      error.value = t(
        "The device firmware or API does not match this build. Choose the matching FAP.",
        "Прошивка или API устройства не совпадает со сборкой. Выбери подходящий FAP.",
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
    v-if="supported"
    class="secondary"
    type="button"
    @click="dialog?.showModal()"
  >
    {{ t("Install via USB", "Установить через USB") }}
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
    @cancel="active && $event.preventDefault()"
  >
    <h3>{{ t("Install WildBoar Lab", "Установка WildBoar Lab") }}</h3>
    <p>
      <code>{{ asset.name }}</code>
    </p>
    <p>
      {{
        t(
          "Connect Flipper Zero with a USB data cable, close qFlipper and leave the device on its home screen. This replaces the app on your microSD. Your settings and logs stay on the card.",
          "Подключи Flipper Zero кабелем с передачей данных, закрой qFlipper и оставь устройство на главном экране. Установка заменит приложение на microSD и сохранит настройки и журналы.",
        )
      }}
    </p>
    <p v-if="stage && !error" role="status">{{ status() }}</p>
    <progress
      v-if="active && stage === 'writing'"
      :value="percent"
      max="100"
      :aria-label="t('Transfer progress', 'Ход передачи')"
    ></progress>
    <p v-if="error" role="alert">{{ error }}</p>
    <div class="actions">
      <button
        v-if="stage !== 'done'"
        type="button"
        class="primary"
        :disabled="active"
        @click="start"
      >
        {{ t("Select Flipper Zero", "Выбрать Flipper Zero") }}
      </button>
      <button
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
