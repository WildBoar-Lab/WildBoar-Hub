<script setup lang="ts">
import { onMounted, ref } from "vue";
import { withBase } from "vitepress";
import type { Transport } from "esptool-js";

type EspPort = ConstructorParameters<typeof Transport>[0];
type Board = { name: string; psram: boolean; path: string; sha: string; md5: string; size: number };
const props = defineProps<{ ru: boolean; boards: Board[] }>();
const t = (en: string, ru: string) => (props.ru ? ru : en);
const supported = ref(false);
const dialog = ref<HTMLDialogElement>();
const boardIndex = ref(0);
const busy = ref(false);
const progress = ref(0);
const stage = ref("");
const error = ref("");
const detected = ref("");
const confirm = ref<((accept: boolean) => void)>();
const erasing = ref(false);

onMounted(() => {
  supported.value = window.isSecureContext && "serial" in navigator;
});

function cancel(event: Event) {
  if (!busy.value) return;
  event.preventDefault();
  confirm.value?.(false);
}

async function install() {
  if (busy.value) return;
  const board = props.boards[boardIndex.value];
  if (!board) return;
  busy.value = true;
  error.value = detected.value = "";
  progress.value = 0;
  stage.value = t("Select the ESP32 serial port.", "Выбери порт ESP32.");
  let transport: Transport | undefined;
  try {
    const serial = (navigator as Navigator & { serial: { requestPort(): Promise<EspPort> } }).serial;
    const port = await serial.requestPort();
    const { ESPLoader, Transport } = await import("esptool-js");
    transport = new Transport(port);
    const loader = new ESPLoader({ transport, baudrate: 115200 });
    stage.value = t("Checking chip, security and memory…", "Проверяю чип, защиту и память…");
    await loader.detectChip();
    if (loader.chip.CHIP_NAME !== "ESP32-S3") throw new Error("chip");
    const { parsedFlags, flashCryptCnt } = await loader.getSecurityInfo();
    if (parsedFlags.SECURE_BOOT_EN || parsedFlags.SECURE_DOWNLOAD_ENABLE || flashCryptCnt !== 0)
      throw new Error("security");
    const features = await loader.chip.getChipFeatures(loader);
    const psram = features.find((feature) => feature.includes("PSRAM"));
    const flash = await loader.detectFlashSize();
    detected.value = `ESP32-S3 · Flash ${flash ?? "?"} · PSRAM ${psram?.match(/\d+MB/)?.[0] ?? (psram ? "?" : "—")}`;
    if (flash !== "8MB" || (board.psram ? !psram?.startsWith("Embedded PSRAM 8MB (") : Boolean(psram)))
      throw new Error("memory");
    stage.value = t("Verifying firmware download…", "Проверяю файл прошивки…");
    const response = await fetch(withBase(board.path), { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error("file");
    const bytes = new Uint8Array(await response.arrayBuffer());
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    const hash = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
    if (hash !== board.sha || bytes.length !== board.size || bytes.length > 8 * 1024 * 1024 ||
        bytes.length % 4 || bytes[0] !== 0xe9 || bytes[12] !== 9 || bytes[13] !== 0)
      throw new Error("file");

    const accepted = await new Promise<boolean>((resolve) => { confirm.value = resolve; });
    confirm.value = undefined;
    if (!accepted) {
      stage.value = t("Cancelled before erasing.", "Отменено до стирания.");
      return;
    }
    await loader.chip.postConnect?.(loader);
    await loader.runStub();
    erasing.value = true;
    stage.value = t("Erasing all ESP32 flash…", "Стираю всю Flash ESP32…");
    await loader.eraseFlash();
    stage.value = t("Writing and verifying firmware…", "Записываю и проверяю прошивку…");
    await loader.writeFlash({
      fileArray: [{ data: bytes, address: 0 }],
      flashMode: "keep",
      flashFreq: "keep",
      flashSize: "keep",
      eraseAll: false,
      compress: true,
      calculateMD5Hash: () => board.md5,
      reportProgress: (_file, written, total) => {
        progress.value = Math.floor(100 * written / total);
      },
    });
    await loader.after().catch(() => {});
    stage.value = t("Firmware verified. If needed, press RESET.", "Прошивка проверена. При необходимости нажми RESET.");
  } catch (failure) {
    const code = failure instanceof Error ? failure.message : "";
    const messages: Record<string, string> = {
      chip: t("This firmware requires ESP32-S3.", "Прошивка подходит только для ESP32-S3."),
      memory: t("Detected memory does not match the selected board.", "Память не соответствует выбранной плате."),
      security: t("Secure Boot or flash security is enabled on this board.", "На плате включена защита загрузки или Flash."),
      file: t("Firmware file failed verification.", "Файл прошивки не прошёл проверку."),
    };
    error.value = messages[code] ?? (failure instanceof DOMException && failure.name === "NotFoundError"
      ? t("No port selected.", "Порт не выбран.")
      : erasing.value
        ? t("Flashing interrupted. Reconnect in BOOT mode and repeat.", "Прошивка прервана. Войди в BOOT и повтори.")
        : t("Unable to check the board. Close other serial apps or enter BOOT mode.", "Не удалось проверить плату. Закрой программы, занявшие порт, или войди в BOOT."));
    stage.value = "";
  } finally {
    await transport?.disconnect().catch(() => {});
    erasing.value = busy.value = false;
  }
}
</script>

<template>
  <button v-if="supported" class="primary" type="button" @click="dialog?.showModal()">
    {{ t("Flash ESP32 via USB", "Прошить ESP32 по USB") }}
  </button>
  <p v-else class="muted">{{ t("Use desktop Chrome or Edge for USB flashing.", "Для прошивки по USB открой сайт в Chrome или Edge на компьютере.") }}</p>
  <dialog ref="dialog" class="panel terminal usb-dialog" @cancel="cancel">
    <h3>{{ t("Install WildBoar Link on ESP32", "Установка WildBoar Link на ESP32") }}</h3>
    <p>{{ t("Unplug the Flipper 5 V lead before connecting the ESP32 by USB. Check the board label, since the browser can verify the chip and memory but cannot identify the carrier board.", "Отсоедини провод 5 В от Flipper перед подключением ESP32 по USB. Сверь маркировку платы. Браузер может определить чип и память, а модель платы нужно подтвердить по маркировке.") }}</p>
    <label>
      {{ t("Board", "Плата") }}
      <select v-model.number="boardIndex" :disabled="busy">
        <option v-for="(board, index) in boards" :key="board.name" :value="index">{{ board.name }}</option>
      </select>
    </label>
    <p v-if="detected"><strong>{{ detected }}</strong></p>
    <p v-if="stage && !confirm" role="status">{{ stage }}</p>
    <p v-if="error" role="alert">{{ error }}</p>
    <progress v-if="erasing" :value="progress" max="100" :aria-label="t('Flash progress', 'Ход прошивки')" />
    <p v-if="confirm">{{ t("Continuing erases the entire ESP32 flash, including firmware and settings.", "Продолжение полностью сотрёт Flash ESP32, включая прошивку и настройки.") }}</p>
    <div class="actions">
      <button v-if="confirm" class="primary" type="button" @click="confirm?.(true)">{{ t("Erase and install", "Стереть и прошить") }}</button>
      <button v-if="confirm" class="secondary" type="button" @click="confirm?.(false)">{{ t("Cancel", "Отмена") }}</button>
      <button v-if="!busy" class="primary" type="button" @click="install">{{ t("Select ESP32 and check", "Выбрать и проверить ESP32") }}</button>
      <button v-if="!busy" class="secondary" type="button" @click="dialog?.close()">{{ t("Close", "Закрыть") }}</button>
    </div>
  </dialog>
</template>
