---
title: "WildBoar Link"
description: "Flipper FAP and ESP32-S3 downloads"
portal: link
---

<script setup>
import { withBase } from "vitepress"
import UsbInstall from "../.vitepress/theme/UsbInstall.vue"
import EspLinkInstall from "../.vitepress/theme/EspLinkInstall.vue"
import assets from "../data/link-release.json"
</script>

## Downloads {#downloads}

**0.9.9-dev** · [Public GitHub release](https://github.com/WildBoar-Lab/WildBoar-Link/releases/tag/v0.9.9-dev)

### Flipper Zero

<div class="actions">
<UsbInstall :assets="assets.flipper" app="link" :ru="false" />
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.9-dev/wildboar_link_official_1.5.1.fap')" download>Download FAP · Official 1.5.1</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.9-dev/wildboar_link_momentum_mntm-012.fap')" download>Download FAP · Momentum mntm-012</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.9-dev/wildboar-link-0.9.9-dev.zip')" download>Freenove bundle ZIP</a>
</div>

Official 1.5.1 uses API 88.2. Momentum mntm-012 uses API 87.1.

### ESP32-S3 firmware

<div class="actions">
<EspLinkInstall :boards="assets.boards" :ru="false" />
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.9-dev/wildboar_link_esp32s3_full_flash.bin')" download>Download BIN · Freenove N8R8</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.9-dev/wildboar_link_esp32s3_devkitc1_n8_full_flash.bin')" download>Download BIN · DevKitC-1 N8</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.9-dev/SHA256SUMS.txt')" download>SHA-256 checksums</a>
</div>

Pick the exact board: **Freenove FNK0085 N8R8** or **Espressif DevKitC-1 v1.0 N8**. The experimental DevKitC-1 build is for 8 MB flash, no PSRAM and RGB LED on GPIO48. Other boards need their own build.

## Flash your ESP32-S3 {#flash}

**From the site.** In desktop Chrome or Edge, select **Flash ESP32 via USB** and match the board label. The installer verifies the ESP32-S3 chip, flash, built-in PSRAM and download security. After confirmation it erases the entire flash, writes the image and verifies it.

**From ZIP or BIN.** Extract and verify the download, then check the label and revision of the board. Replace PORT with the serial port. The example is for Freenove. For DevKitC-1 v1.0 N8, use its separate BIN.

~~~sh
python3 -m pip install esptool==4.9.0
python3 -m esptool --chip esp32s3 --port PORT flash_id
python3 -m esptool --chip esp32s3 --port PORT get_security_info
~~~

Check that 8 MB of flash is detected, the board label matches the PSRAM profile and Secure Boot, Secure Download and flash encryption are disabled. The next command erases all ESP32 flash contents. Back up first if you need a rollback.

~~~sh
python3 -m esptool --chip esp32s3 --port PORT write_flash --erase-all 0x0 wildboar_link_esp32s3_full_flash.bin
~~~

Disconnect the Flipper 5 V lead before connecting ESP32 USB. If the bootloader is unavailable, hold BOOT, tap RESET/EN and release BOOT. [Complete module guide](https://github.com/WildBoar-Lab/WildBoar-Link/blob/main/docs/install.md) · [Wiring and board files](https://github.com/WildBoar-Lab/WildBoar-Link/blob/main/docs/hardware/assembly.md)

## Wiring {#wiring}

- **Flipper 13 TX → ESP32 GPIO21 RX**
- **Flipper 14 RX ← ESP32 GPIO47 TX**
- **Flipper 8 GND ↔ ESP32 GND**

UART uses 3.3 V logic at 115200, 8N1. Start with ESP32 USB power. For the four-wire adapter connect Flipper pin 1 to the verified 5 V input on the ESP32 board only with both ESP32 USB ports unplugged. [Flipper GPIO](https://docs.flipper.net/zero/gpio-and-modules) · [Freenove pinout](https://github.com/Freenove/Freenove_ESP32_S3_WROOM_Board/blob/main/ESP32S3_Pinout.png)

<img :src="withBase('/media/link-power-wiring.png')" alt="Four-wire Link wiring with GND on pin 8" />

**First test.** Open Link and check that the module appears on Home. Go to Hardware → Flipper UART and press OK for PING. On battery power, use Home → Down → 5V to enable pin 1. With Flipper USB connected, USB supplies pin 1.

## Install or update Link {#update}

Close Link and copy the selected FAP via qFlipper to **apps/Tools/wildboar_link.fap**. Keep **apps_data/wildboar_link/** for a regular update.

- **Clean settings with a backup.** Rename **apps_data/wildboar_link** to **apps_data/wildboar_link.old**. If that name exists, add a date. You can copy the previous FAP into that backup before replacing it.
- **Delete old data.** Manually delete only **apps_data/wildboar_link**. The app creates a new directory when it saves. This removes Link Wi-Fi passwords, settings, history and profiles.

WildBoar Lab uses a separate directory. Link backups contain unencrypted Wi-Fi passwords, so keep them private.

Open **Apps → Tools → WildBoar Link**, then test **Hardware → Flipper UART → OK**.
