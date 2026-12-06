---
title: "WildBoar Link"
description: "Flipper FAP and ESP32-S3 downloads"
portal: link
---

<script setup>
import { withBase } from "vitepress"
</script>

## Downloads {#downloads}

**0.9.6-dev** is a development build. The binaries compiled locally. Hardware verification is pending.

### Flipper Zero

<div class="actions">
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.6-dev/wildboar_link_official_1.5.1.fap')" download>Download FAP · Official 1.5.1</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.6-dev/wildboar_link_momentum_mntm-012.fap')" download>Download FAP · Momentum mntm-012</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.6-dev/wildboar-link-0.9.6-dev.zip')" download>Freenove bundle ZIP</a>
</div>

Official 1.5.1 uses API 88.2. Momentum mntm-012 uses API 87.1.

### ESP32-S3 firmware

<div class="actions">
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.6-dev/wildboar_link_esp32s3_full_flash.bin')" download>Download BIN · Freenove N8R8</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.6-dev/wildboar_link_esp32s3_devkitc1_n8_full_flash.bin')" download>Download BIN · DevKitC-1 N8</a>
<a class="secondary" :href="withBase('/downloads/wildboar-link/0.9.6-dev/SHA256SUMS.txt')" download>SHA-256 checksums</a>
</div>

Pick the exact board: **Freenove FNK0085 N8R8** or **Espressif DevKitC-1 v1.0 N8**. The experimental DevKitC-1 build is for 8 MB flash, no PSRAM and RGB LED on GPIO48. Other boards need their own build.

## Flash your ESP32-S3 {#flash}

1. Check the model and download its BIN. Disconnect the Flipper 5 V lead before plugging an ESP32 USB cable into the computer.
2. Find the ESP32 USB serial port. Replace PORT with the actual port and use the name of the downloaded BIN.
3. Write the complete image at address 0x0.

~~~sh
python3 -m pip install esptool==4.9.0
python3 -m esptool --chip esp32s3 --port PORT write_flash 0x0 wildboar_link_esp32s3_full_flash.bin
~~~

Writing the BIN replaces the old firmware in affected sectors. If you need a rollback, back up the old ESP32 flash first. A full ESP32 erase is optional and removes all data on the ESP32. [Espressif esptool](https://docs.espressif.com/projects/esptool/en/release-v4/esp32s3/esptool/basic-commands.html)

For a backup, create an **esp32.old** directory on your computer and run this command before flashing:

~~~sh
mkdir -p esp32.old
python3 -m esptool --chip esp32s3 --port PORT read_flash 0 ALL esp32.old/flash.bin
~~~

## Wiring {#wiring}

- **Flipper 13 TX → ESP32 GPIO21 RX**
- **Flipper 14 RX ← ESP32 GPIO47 TX**
- **Flipper 8 GND ↔ ESP32 GND**

UART uses 3.3 V logic at 115200, 8N1. Start with ESP32 USB power. For the four-wire adapter connect Flipper pin 1 to the verified 5 V input on the ESP32 board only with both ESP32 USB ports unplugged. [Flipper GPIO](https://docs.flipper.net/zero/gpio-and-modules) · [Freenove pinout](https://github.com/Freenove/Freenove_ESP32_S3_WROOM_Board/blob/main/ESP32S3_Pinout.png)

<img :src="withBase('/media/link-power-wiring.png')" alt="Four-wire Link wiring with GND on pin 8" />

## Install or update Link {#update}

Close Link and copy the selected FAP via qFlipper to **apps/Tools/wildboar_link.fap**. Keep **apps_data/wildboar_link/** for a regular update.

- **Clean settings with a backup.** Rename **apps_data/wildboar_link** to **apps_data/wildboar_link.old**. If that name exists, add a date. You can copy the previous FAP into that backup before replacing it.
- **Delete old data.** Manually delete only **apps_data/wildboar_link**. The app creates a new directory when it saves. This removes Link Wi-Fi passwords, settings, history and profiles.

WildBoar Lab uses a separate directory. Link backups contain unencrypted Wi-Fi passwords, so keep them private.

Open **Apps → Tools → WildBoar Link**, then test **Hardware → Flipper UART → OK**.
