<script setup lang="ts">
import { computed, ref } from "vue";
import { withBase } from "vitepress";
import UsbInstall from "./UsbInstall.vue";
import EspLinkInstall from "./EspLinkInstall.vue";
import assets from "../../data/link-release.json";

const props = defineProps<{ ru: boolean }>();
const t = (en: string, ru: string) => (props.ru ? ru : en);
const source = "https://github.com/WildBoar-Lab/WildBoar-Link";
const version = "0.9.9-dev";
const download = (name: string) =>
  withBase(`/downloads/wildboar-link/${version}/${name}`);
const firmware = ref("official");
const selected = computed(() =>
  assets.flipper.find((a) => a.firmware === firmware.value),
);
const modules = [
  [
    "Wi-Fi Networks",
    "Browse 2.4 GHz networks, compare channels and join with your own password.",
    "Просмотр сетей 2,4 ГГц, анализ каналов и подключение с паролем.",
  ],
  [
    "Bluetooth LE",
    "Inspect advertisements and view services on a selected device.",
    "Объявления и сервисы выбранного BLE-устройства.",
  ],
  [
    "Network Tools",
    "Check gateway reachability, IPv4 ranges, DNS, TCP and local services.",
    "Пинг шлюза и диапазона IPv4, DNS, TCP и локальные сервисы.",
  ],
  [
    "Signal Tracker",
    "Follow signal strength over time and export samples to microSD.",
    "График уровня сигнала и экспорт измерений на microSD.",
  ],
  [
    "Saved Data",
    "Keep Wi-Fi credentials, server profiles, favorites and logs on the card.",
    "Пароли Wi-Fi, профили, избранное и журнал на карте памяти.",
  ],
  [
    "Hardware",
    "Check UART, memory and module firmware, or control 5 V output on battery.",
    "Проверка UART, памяти и прошивки. Управление 5 В от аккумулятора.",
  ],
];
</script>

<template>
  <div class="actions">
    <a class="primary" href="#downloads">{{ t("Downloads", "Загрузки") }}</a>
    <a class="secondary" href="#installation">{{
      t("Installation", "Установка")
    }}</a>
    <a :href="withBase((ru ? '/ru' : '') + '/docs/wildboar-link')">{{
      t("Documentation", "Документация")
    }}</a>
    <a :href="source">{{ t("Source", "Исходники") }}</a>
    <a :href="source + '/issues'">{{ t("Issues", "Сообщить об ошибке") }}</a>
  </div>

  <section id="usb-install" class="section panel">
    <h2>{{ t("Install directly over USB", "Установка напрямую по USB") }}</h2>
    <p>
      {{
        t(
          "Connect one device with a USB data cable and use Chrome or Edge on a computer.",
          "Подключи одно устройство кабелем с передачей данных и открой сайт в Chrome или Edge на компьютере.",
        )
      }}
    </p>
    <div class="actions">
      <UsbInstall :assets="assets.flipper" app="link" :ru="ru" />
      <EspLinkInstall :boards="assets.boards" :ru="ru" />
    </div>
  </section>

  <section class="section">
    <h2>{{ t("On Flipper Zero", "На Flipper Zero") }}</h2>
    <div class="grid">
      <article
        v-for="[screen, label] in [
          ['wifi', 'Wi-Fi Networks'],
          ['tools', 'Network Tools'],
        ]"
        :key="screen"
        class="panel"
      >
        <a :href="withBase('/media/wildboar-link-' + screen + '-preview.png')">
          <img
            class="screen"
            :src="withBase('/media/wildboar-link-' + screen + '-preview.png')"
            :alt="label + ' interface preview'"
            width="512"
            height="256"
            loading="lazy"
          />
        </a>
        <h3>{{ label }}</h3>
      </article>
    </div>
  </section>

  <section id="downloads" class="section panel">
    <h2>{{ t("Downloads", "Загрузки") }}</h2>
    <p>
      {{
        t(
          "Choose the exact firmware installed on your Flipper Zero. USB installation can identify it automatically.",
          "Выбери точную прошивку Flipper Zero. Установщик USB может определить её автоматически.",
        )
      }}
    </p>
    <div class="filters">
      <label
        >{{ t("Version", "Версия") }}
        <select>
          <option>
            {{ version }} · {{ t("prerelease", "предварительная версия") }}
          </option>
        </select>
      </label>
      <label
        >{{ t("Firmware", "Прошивка") }}
        <select v-model="firmware">
          <option value="official">Official Firmware</option>
          <option value="momentum">Momentum Firmware</option>
        </select>
      </label>
    </div>
    <article v-if="selected" class="asset">
      <h3>{{ selected.name }}</h3>
      <p>
        {{
          selected.firmware === "momentum"
            ? "mntm-" + selected.target
            : selected.target
        }}
        · API {{ selected.api }} · {{ (selected.size / 1024).toFixed(1) }} KiB
      </p>
      <p class="checksum">
        SHA-256 <code>{{ selected.sha }}</code>
      </p>
      <div class="actions">
        <a class="primary" :href="withBase(selected.local.path)" download>{{
          t("Download FAP", "Скачать FAP")
        }}</a>
        <a class="secondary" href="#usb-install">{{
          t("Install over USB", "Установить по USB")
        }}</a>
      </div>
    </article>
    <p class="muted">
      <a :href="source + '/releases/tag/v' + version">{{
        t(
          "Release notes and all files on GitHub",
          "Описание релиза и все файлы на GitHub",
        )
      }}</a>
    </p>
  </section>

  <section id="flash" class="section panel">
    <h2>{{ t("ESP32-S3 firmware", "Прошивка ESP32-S3") }}</h2>
    <p>
      {{
        t(
          "Use the ZIP for the complete Freenove kit, download a board-specific BIN, or flash the ESP32 through USB.",
          "Скачай полный ZIP для Freenove, отдельный BIN для своей платы или прошей ESP32 через USB.",
        )
      }}
    </p>
    <div class="actions">
      <a class="secondary" href="#usb-install">{{
        t("Install over USB", "Установить по USB")
      }}</a>
      <a
        class="secondary"
        :href="download('wildboar-link-' + version + '.zip')"
        download
        >{{ t("Download complete ZIP", "Скачать полный ZIP") }}</a
      >
    </div>
    <article v-for="board in assets.boards" :key="board.name" class="asset">
      <h3>{{ board.name }}</h3>
      <p>
        8 MB flash ·
        {{
          board.psram
            ? t("8 MB PSRAM", "8 МБ PSRAM")
            : t(
                "No PSRAM · experimental build",
                "Без PSRAM · экспериментальная сборка",
              )
        }}
      </p>
      <p class="checksum">
        SHA-256 <code>{{ board.sha }}</code>
      </p>
      <a class="secondary" :href="withBase(board.path)" download>{{
        t("Download BIN", "Скачать BIN")
      }}</a>
    </article>
    <p>
      <a
        :href="
          withBase(
            ru
              ? '/ru/docs/wildboar-link#своя-плата-esp32-s3'
              : '/docs/wildboar-link#use-your-own-esp32-s3',
          )
        "
      >
        {{ t("Using another ESP32-S3 board?", "Другая плата ESP32-S3?") }}
      </a>
    </p>
    <p class="muted">
      <a :href="download('SHA256SUMS.txt')" download>{{
        t("Download SHA-256 checksums", "Скачать контрольные суммы SHA-256")
      }}</a>
    </p>
  </section>

  <section id="installation" class="section">
    <h2>{{ t("Installation", "Установка") }}</h2>
    <div class="grid">
      <article id="update" class="panel">
        <h3>Flipper Zero</h3>
        <p v-if="ru">
          Закрой Link и qFlipper, подключи кабель USB с передачей данных и
          выбери <strong>Установить через USB</strong>. Для установки вручную
          скопируй подходящий FAP в <code>apps/Tools/wildboar_link.fap</code>.
        </p>
        <p v-else>
          Close Link and qFlipper, connect a USB data cable and choose
          <strong>Install via USB</strong> in Chrome or Edge. For manual
          installation, use qFlipper to copy the selected FAP to
          <code>apps/Tools/wildboar_link.fap</code>.
        </p>
        <p v-if="ru">
          Оставь <code>apps_data/wildboar_link/</code> на microSD, чтобы
          сохранить пароли, профили и журнал.
        </p>
        <p v-else>
          Keep <code>apps_data/wildboar_link/</code> on the microSD to preserve
          credentials, profiles and logs.
        </p>
      </article>
      <article class="panel">
        <h3>ESP32-S3</h3>
        <p>
          {{
            t(
              "Disconnect the Flipper 5 V lead before connecting ESP32 USB. Check the board label and select the matching profile. The installer checks the chip, flash, PSRAM and security state before asking to erase all ESP32 flash.",
              "Перед подключением USB ESP32 отсоедини провод 5 В от Flipper. Сверь маркировку платы. Перед запросом полной очистки установщик проверит чип, Flash, PSRAM и защиту загрузки.",
            )
          }}
        </p>
        <p>
          {{
            t(
              "If automatic bootloader entry fails, hold BOOT, tap RESET/EN and release BOOT. Use the full guide for manual BIN installation.",
              "Если загрузчик не запускается автоматически, удерживай BOOT, нажми RESET/EN и отпусти BOOT. Установка из BIN описана в полной инструкции.",
            )
          }}
        </p>
      </article>
    </div>
    <div class="actions">
      <a
        class="secondary"
        :href="
          source +
          (ru ? '/blob/main/docs/ru/README.md' : '/blob/main/docs/install.md')
        "
        >{{ t("Full installation guide", "Полная инструкция установки") }}</a
      >
    </div>
  </section>

  <section id="wiring" class="section panel">
    <h2>{{ t("Build the module", "Сборка модуля") }}</h2>
    <p>
      {{
        t(
          "With power disconnected, wire Flipper TX 13 to ESP32 RX GPIO21, Flipper RX 14 to ESP32 TX GPIO47, and Flipper GND 8 to ESP32 GND. UART uses 3.3 V logic at 115200, 8N1.",
          "При отключённом питании соедини Flipper TX 13 с ESP32 RX GPIO21, Flipper RX 14 с ESP32 TX GPIO47 и Flipper GND 8 с ESP32 GND. UART использует логику 3,3 В, скорость 115200, 8N1.",
        )
      }}
    </p>
    <p v-if="ru">
      Для первого запуска питай ESP32 через USB с отсоединённым проводом 5 В.
      Затем открой <strong>Hardware → Flipper UART → OK</strong> для проверки
      связи.
    </p>
    <p v-else>
      For your first test, use ESP32 USB power with the 5 V lead disconnected.
      Then open <strong>Hardware → Flipper UART → OK</strong> to ping the
      module.
    </p>
    <img
      :src="withBase('/media/link-power-wiring.png')"
      alt="Four-wire diagram with Flipper pin 1 through JP1, ground on pin 8 and crossed UART"
      width="1200"
      height="582"
      loading="lazy"
    />
    <p v-if="ru">
      Подключай пин 1 к подтверждённому входу 5 В при отключённом USB ESP32. При
      питании от аккумулятора включи выход через
      <strong>Home → вниз → 5V</strong>. С подключённым USB Flipper пин 1
      получает питание от USB.
    </p>
    <p v-else>
      Use Flipper pin 1 only with the board's documented 5 V input and ESP32 USB
      unplugged. On battery power, open <strong>Home → Down: 5V</strong>. When
      Flipper is powered by USB, pin 1 is supplied directly by USB.
    </p>
    <div class="actions">
      <a
        class="secondary"
        :href="source + '/blob/main/docs/hardware/assembly.md'"
        >{{ t("Wiring and KiCad adapter files", "Схемы и платы KiCad") }}</a
      >
    </div>
  </section>

  <section class="section">
    <h2>{{ t("What you can do", "Возможности") }}</h2>
    <div class="grid">
      <article
        v-for="[name, description, local] in modules"
        :key="name"
        class="panel"
      >
        <h3>{{ name }}</h3>
        <p>{{ t(description, local) }}</p>
      </article>
    </div>
    <div class="actions">
      <a :href="source + '#readme'">{{
        t("Project README", "README проекта")
      }}</a>
      <a :href="source + '/blob/main/CHANGELOG.md'">{{
        t("Changelog", "История версий")
      }}</a>
    </div>
  </section>
</template>
