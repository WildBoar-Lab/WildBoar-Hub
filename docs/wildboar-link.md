# WildBoar Link

Use Flipper Zero with an external ESP32-S3 for Wi-Fi, Bluetooth LE and network diagnostics.

[Open the USB installers](../apps/wildboar-link#usb-install) · [Download FAP, BIN or ZIP](../apps/wildboar-link#downloads)

## Full documentation

### Install and use

- [Project README](./projects/wildboar-link/readme)
- [Installation and updates](./projects/wildboar-link/installation)
- [Wiring and board profiles](./projects/wildboar-link/hardware-assembly)
- [Wi-Fi security](./projects/wildboar-link/wifi-security)

### Protocol and testing

- [WBLP protocol](./projects/wildboar-link/wblp)
- [Product specification](./projects/wildboar-link/product-specification)
- [Hardware checklist](./projects/wildboar-link/hardware-check)
- [Hardware acceptance record](./projects/wildboar-link/hardware-acceptance)

### Build and release

- [Build and release readiness](./projects/wildboar-link/release-readiness)
- [Flipper Apps Catalog submission](./projects/wildboar-link/app-catalog)
- [Changelog](./projects/wildboar-link/changelog)
- [Russian quick start](./projects/wildboar-link/russian-quick-start)

## Install on Flipper Zero

1. Connect Flipper with a USB data cable and open the Link page in Chrome or Edge on a computer. Close qFlipper and exit Link on the device.
2. Select **Install on Flipper via USB**, choose the Flipper port, then confirm the firmware match and installation. The site writes and verifies the FAP on microSD.
3. On Flipper, open **Apps → Tools → WildBoar Link**.

For manual installation, download the FAP for **Official 1.5.1 (API 88.2)** or **Momentum mntm-012 (API 87.1)** and copy it to `apps/Tools/wildboar_link.fap` with qFlipper. Keep `apps_data/wildboar_link/` to preserve Wi-Fi credentials, profiles and logs.

## Flash the ESP32-S3

- **Freenove FNK0085 N8R8** is the primary target, with 8 MB flash and 8 MB PSRAM.
- **Espressif ESP32-S3-DevKitC-1 v1.0 N8** is an experimental target, with 8 MB flash and no PSRAM.

Disconnect the 5 V lead from Flipper before connecting ESP32 to USB. On the Link page select **Flash ESP32 via USB**, choose the exact board from its label, then choose its serial port. The browser checks the ESP32-S3 chip, flash, built-in PSRAM and security settings. Confirm **Erase and install** only when ready to erase all firmware and data on ESP32. The installer verifies the written image.

If the bootloader does not respond, hold BOOT, tap RESET/EN, release BOOT and retry. For installation from a downloaded image, use the [manual ZIP/BIN instructions](https://github.com/WildBoar-Lab/WildBoar-Link/blob/main/docs/install.md#clean-esp32-installation).

## Use your own ESP32-S3

The source also includes profiles for **DevKitC-1 N8R8 / DevKitC-1U N8R8** and **Seeed XIAO ESP32S3 (8 MB flash, 8 MB PSRAM)**. Both use **GPIO1 for RX** and **GPIO2 for TX**. On XIAO those pins are D0 and D1. These profiles are available as source builds and still need on-board testing.

For another ESP32-S3, match the PlatformIO board, flash and PSRAM configuration to your hardware. Pick two available 3.3 V UART pins. The firmware lets you set RX, TX and the optional LED at build time. See the [board list and build commands](https://github.com/WildBoar-Lab/WildBoar-Link/blob/main/docs/hardware/assembly.md#board-profiles).

## Wire and test the module

With power disconnected, connect:

- **Flipper 13 TX → ESP32 GPIO21 RX**
- **Flipper 14 RX ← ESP32 GPIO47 TX**
- **Flipper 8 GND ↔ ESP32 GND**

For the first test, use ESP32 USB power and leave Flipper pin 1 disconnected. UART uses 3.3 V logic, 115200 baud, 8N1. Once Link shows **ESP32-S3 connected**, open **Hardware → Flipper UART** and press **OK** to ping it.

For a four-wire module, disconnect ESP32 USB before joining **Flipper pin 1** to the board's documented **5 V input**. On battery power, use **Home → Down: 5V** to enable the output. When Flipper runs on USB, the cable supplies pin 1 directly.

[Wiring diagrams and KiCad files](https://github.com/WildBoar-Lab/WildBoar-Link/blob/main/docs/hardware/assembly.md)

## First network check

Open **Wi-Fi Networks**, scan and choose your network. Press **OK** to join and enter its password if prompted. Once you have an IP address, press **OK** again to open **Network Tools**. Start with **Ping gateway**.
