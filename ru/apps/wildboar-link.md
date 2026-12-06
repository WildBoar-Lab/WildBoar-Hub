---
title: "WildBoar Link"
description: "Загрузки Flipper FAP и ESP32-S3"
portal: link
---

<script setup>
import { withBase } from "vitepress"
import UsbInstall from "../../.vitepress/theme/UsbInstall.vue"
import EspLinkInstall from "../../.vitepress/theme/EspLinkInstall.vue"
import assets from "../../data/link-release.json"
</script>

## Загрузки {#downloads}

**0.9.9-dev** · [Публичный релиз на GitHub](https://github.com/WildBoar-Lab/WildBoar-Link/releases/tag/v0.9.9-dev)

### Flipper Zero

<div class="actions">
<UsbInstall :assets="assets.flipper" app="link" :ru="true" />
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.9-dev/wildboar_link_official_1.5.1.fap')" download>Скачать FAP · Official 1.5.1</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.9-dev/wildboar_link_momentum_mntm-012.fap')" download>Скачать FAP · Momentum mntm-012</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.9-dev/wildboar-link-0.9.9-dev.zip')" download>Комплект Freenove ZIP</a>
</div>

Для Official 1.5.1 нужен API 88.2, для Momentum mntm-012 — API 87.1.

### Готовая прошивка ESP32-S3

<div class="actions">
<EspLinkInstall :boards="assets.boards" :ru="true" />
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.9-dev/wildboar_link_esp32s3_full_flash.bin')" download>Скачать BIN · Freenove N8R8</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.9-dev/wildboar_link_esp32s3_devkitc1_n8_full_flash.bin')" download>Скачать BIN · DevKitC-1 N8</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.9-dev/SHA256SUMS.txt')" download>Контрольные суммы SHA-256</a>
</div>

Выбери точную модель: **Freenove FNK0085 N8R8** или **Espressif DevKitC-1 v1.0 N8**. Экспериментальная сборка DevKitC-1 рассчитана на 8 МБ Flash без PSRAM, RGB LED на GPIO48. Для остальных плат нужна отдельная сборка.

## Как прошить свою ESP32-S3 {#flash}

**По USB с сайта.** Открой страницу в Chrome или Edge, выбери «Прошить ESP32 по USB» и модель с маркировки платы. Установщик проверяет ESP32-S3, Flash, встроенную PSRAM и защиту загрузки. Только после подтверждения он полностью стирает Flash, записывает образ и проверяет запись.

**Из ZIP или BIN.** Распакуй комплект и проверь контрольные суммы. До стирания сверь модель и ревизию платы. Подставь фактический USB-порт за PORT. Команды ниже рассчитаны на Freenove. Для DevKitC-1 v1.0 N8 скачай отдельный BIN.

~~~sh
python3 -m pip install esptool==4.9.0
python3 -m esptool --chip esp32s3 --port PORT flash_id
python3 -m esptool --chip esp32s3 --port PORT get_security_info
~~~

Проверь, что обнаружена Flash 8 МБ, PSRAM соответствует маркировке, а Secure Boot, Secure Download и шифрование Flash выключены. Следующая команда удалит все данные ESP32. Если нужен откат,сохрани дамп Flash.

~~~sh
python3 -m esptool --chip esp32s3 --port PORT write_flash --erase-all 0x0 wildboar_link_esp32s3_full_flash.bin
~~~

Перед USB отсоедини провод 5 В между ESP32 и Flipper. Если порт отвечает, но загрузчик недоступен, удерживай BOOT, коротко нажми RESET/EN, затем отпусти BOOT. [Полная инструкция по модулю](https://github.com/WildBoar-Lab/WildBoar-Link/blob/main/docs/install.md) · [Схема и файлы платы](https://github.com/WildBoar-Lab/WildBoar-Link/blob/main/docs/hardware/assembly.md)

## Подключение {#wiring}

- **Flipper 13 TX → ESP32 GPIO21 RX**
- **Flipper 14 RX ← ESP32 GPIO47 TX**
- **Flipper 8 GND ↔ ESP32 GND**

UART использует логику 3,3 В, скорость 115200, 8N1. Для первого запуска питай ESP32 через USB. В четырёхпроводном варианте пин 1 Flipper подключается к подтверждённому входу 5 В платы ESP32 только при отключённых USB-кабелях ESP32. [Flipper GPIO](https://docs.flipper.net/zero/gpio-and-modules) · [Freenove pinout](https://github.com/Freenove/Freenove_ESP32_S3_WROOM_Board/blob/main/ESP32S3_Pinout.png)

<img :src="withBase('/media/link-power-wiring.png')" alt="Схема WildBoar Link, земля на пине 8" />

**Проверка.** Открой Link. На Home должна появиться информация о модуле. В Hardware → Flipper UART нажми OK для PING. При питании Flipper от аккумулятора пин 1 включается в Home → вниз → 5V. С подключённым USB Flipper пин 1 получает питание от USB.

## Установка и старые данные {#update}

Закрой Link и скопируй выбранный FAP через qFlipper в **apps/Tools/wildboar_link.fap**. Для обычного обновления сохрани **apps_data/wildboar_link/**.

- **Чистые настройки с копией.** Переименуй **apps_data/wildboar_link** в **apps_data/wildboar_link.old**. Если имя занято, добавь дату. По желанию скопируй туда предыдущий FAP перед заменой.
- **Стереть старые данные.** Удали вручную только **apps_data/wildboar_link**. При следующем сохранении Link создаст папку заново. Удаление сотрёт пароли Wi-Fi, настройки, журнал и профили Link.

У WildBoar Lab отдельная папка. Копия Link содержит Wi-Fi пароли без шифрования, храни её отдельно от файлов для общего доступа.

Открой **Apps → Tools → WildBoar Link**, затем проверь связь через **Hardware → Flipper UART → OK**.
