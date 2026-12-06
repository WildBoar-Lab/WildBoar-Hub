---
title: "WildBoar Link"
description: "Загрузки Flipper FAP и ESP32-S3"
portal: link
---

<script setup>
import { withBase } from "vitepress"
</script>

## Загрузки {#downloads}

**0.9.6-dev** — версия разработки. Сборки проверены локально. Испытания на устройствах ещё впереди.

### Flipper Zero

<div class="actions">
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.6-dev/wildboar_link_official_1.5.1.fap')" download>Скачать FAP · Official 1.5.1</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.6-dev/wildboar_link_momentum_mntm-012.fap')" download>Скачать FAP · Momentum mntm-012</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.6-dev/wildboar-link-0.9.6-dev.zip')" download>Комплект Freenove ZIP</a>
</div>

Для Official 1.5.1 нужен API 88.2, для Momentum mntm-012 — API 87.1.

### Готовая прошивка ESP32-S3

<div class="actions">
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.6-dev/wildboar_link_esp32s3_full_flash.bin')" download>Скачать BIN · Freenove N8R8</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.6-dev/wildboar_link_esp32s3_devkitc1_n8_full_flash.bin')" download>Скачать BIN · DevKitC-1 N8</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.6-dev/SHA256SUMS.txt')" download>Контрольные суммы SHA-256</a>
</div>

Выбери точную модель: **Freenove FNK0085 N8R8** или **Espressif DevKitC-1 v1.0 N8**. Экспериментальная сборка DevKitC-1 рассчитана на 8 МБ Flash без PSRAM, RGB LED на GPIO48. Для остальных плат нужна отдельная сборка.

## Как прошить свою ESP32-S3 {#flash}

1. Сверь маркировку платы и скачай подходящий BIN. Перед подключением ESP32 к компьютеру по USB отсоедини линию 5 В от Flipper.
2. Найди USB-порт ESP32. Подставь его вместо PORT и укажи имя скачанного BIN. Пример ниже для Freenove.
3. Запиши полный образ по адресу 0x0.

~~~sh
python3 -m pip install esptool==4.9.0
python3 -m esptool --chip esp32s3 --port PORT write_flash 0x0 wildboar_link_esp32s3_full_flash.bin
~~~

Запись BIN заменяет старую прошивку в затронутых секторах. Для отката сначала сохрани дамп Flash ESP32. Полное стирание выполняется только при необходимости и удаляет все данные на ESP32. [Espressif esptool](https://docs.espressif.com/projects/esptool/en/release-v4/esp32s3/esptool/basic-commands.html)

Для копии исходной Flash создай папку **esp32.old** на компьютере и выполни команду до прошивки:

~~~sh
mkdir -p esp32.old
python3 -m esptool --chip esp32s3 --port PORT read_flash 0 ALL esp32.old/flash.bin
~~~

## Подключение {#wiring}

- **Flipper 13 TX → ESP32 GPIO21 RX**
- **Flipper 14 RX ← ESP32 GPIO47 TX**
- **Flipper 8 GND ↔ ESP32 GND**

UART использует логику 3,3 В, скорость 115200, 8N1. Для первого запуска питай ESP32 через USB. В четырёхпроводном варианте пин 1 Flipper подключается к подтверждённому входу 5 В платы ESP32 только при отключённых USB-кабелях ESP32. [Flipper GPIO](https://docs.flipper.net/zero/gpio-and-modules) · [Freenove pinout](https://github.com/Freenove/Freenove_ESP32_S3_WROOM_Board/blob/main/ESP32S3_Pinout.png)

<img :src="withBase('/media/link-power-wiring.png')" alt="Схема WildBoar Link, земля на пине 8" />

## Установка и старые данные {#update}

Закрой Link и скопируй выбранный FAP через qFlipper в **apps/Tools/wildboar_link.fap**. Для обычного обновления сохрани **apps_data/wildboar_link/**.

- **Чистые настройки с копией.** Переименуй **apps_data/wildboar_link** в **apps_data/wildboar_link.old**. Если имя занято, добавь дату. По желанию скопируй туда предыдущий FAP перед заменой.
- **Стереть старые данные.** Удали вручную только **apps_data/wildboar_link**. При следующем сохранении Link создаст папку заново. Удаление сотрёт пароли Wi-Fi, настройки, журнал и профили Link.

У WildBoar Lab отдельная папка. Копия Link содержит Wi-Fi пароли без шифрования, храни её отдельно от файлов для общего доступа.

Открой **Apps → Tools → WildBoar Link**, затем проверь связь через **Hardware → Flipper UART → OK**.
