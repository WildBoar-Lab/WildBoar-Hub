# WildBoar Link

Подключи внешний ESP32-S3 к Flipper Zero для работы с Wi-Fi, Bluetooth LE и сетевой диагностикой.

[Открыть установщики USB](../apps/wildboar-link#usb-install) · [Скачать FAP, BIN или ZIP](../apps/wildboar-link#downloads)

## Полная документация

### Установка и использование

- [README проекта](./projects/wildboar-link/readme)
- [Установка и обновление](./projects/wildboar-link/installation)
- [Распиновка и профили плат](./projects/wildboar-link/hardware-assembly)
- [Защита Wi-Fi](./projects/wildboar-link/wifi-security)

### Протокол и проверка

- [Протокол WBLP](./projects/wildboar-link/wblp)
- [Спецификация продукта](./projects/wildboar-link/product-specification)
- [Проверка на оборудовании](./projects/wildboar-link/hardware-check)
- [Протокол аппаратной приёмки](./projects/wildboar-link/hardware-acceptance)

### Сборка и выпуск

- [Сборка и готовность к выпуску](./projects/wildboar-link/release-readiness)
- [Подача в Flipper Apps Catalog](./projects/wildboar-link/app-catalog)
- [История версий](./projects/wildboar-link/changelog)
- [Краткое руководство на русском](./projects/wildboar-link/russian-quick-start)

## Установка на Flipper Zero

1. Подключи Flipper кабелем USB с передачей данных. Открой страницу Link в Chrome или Edge на компьютере. Закрой qFlipper и выйди из Link на устройстве.
2. Нажми **Установить на Flipper по USB**, выбери порт и подтверди прошивку и установку. Сайт скопирует FAP на microSD и проверит запись.
3. На Flipper открой **Apps → Tools → WildBoar Link**.

Для ручной установки скачай FAP под **Official 1.5.1 (API 88.2)** или **Momentum mntm-012 (API 87.1)** и скопируй через qFlipper в `apps/Tools/wildboar_link.fap`. Сохраняй папку `apps_data/wildboar_link/`, чтобы сохранить пароли, профили и журнал.

## Прошивка ESP32-S3

- **Freenove FNK0085 N8R8** — основная плата, 8 МБ Flash и 8 МБ PSRAM.
- **Espressif ESP32-S3-DevKitC-1 v1.0 N8** — экспериментальный профиль, 8 МБ Flash без PSRAM.

Отсоедини провод 5 В от Flipper и подключи ESP32 через USB. На странице Link нажми **Прошить ESP32 по USB**, выбери плату по её маркировке и укажи порт. Установщик проверит чип ESP32-S3, Flash, встроенную PSRAM и защиту загрузки. **Стереть и прошить** полностью очистит Flash ESP32, запишет образ и проверит результат.

Если загрузчик не отвечает, удерживай BOOT, коротко нажми RESET/EN, отпусти BOOT и повтори. Для прошивки из скачанного файла смотри [инструкцию ZIP/BIN](https://github.com/WildBoar-Lab/WildBoar-Link/blob/main/docs/install.md#clean-esp32-installation).

## Своя плата ESP32-S3

Для **DevKitC-1 N8R8 / DevKitC-1U N8R8** и **Seeed XIAO ESP32S3 (8 МБ Flash и 8 МБ PSRAM)** доступны профили сборки из исходников. Они используют **GPIO1 для RX** и **GPIO2 для TX**. На XIAO это D0 и D1. Эти сборки ещё нужно проверить на физических платах.

Для другой ESP32-S3 подбери профиль PlatformIO под свою Flash и PSRAM и выбери два свободных GPIO с логикой 3,3 В. RX, TX и светодиод задаются параметрами сборки. [Список плат и команды сборки](https://github.com/WildBoar-Lab/WildBoar-Link/blob/main/docs/hardware/assembly.md#board-profiles)

## Сборка и проверка

При отключённом питании соедини:

- **Flipper 13 TX → ESP32 GPIO21 RX**
- **Flipper 14 RX ← ESP32 GPIO47 TX**
- **Flipper 8 GND ↔ ESP32 GND**

Для первого запуска питай ESP32 через USB и оставь пин 1 Flipper без провода. UART работает с логикой 3,3 В на 115200 бод, 8N1. После сообщения **ESP32-S3 connected** открой **Hardware → Flipper UART** и нажми **OK**.

Для питания модуля от Flipper отключи USB ESP32 и подсоедини пин **1 (+5 В)** к подтверждённому входу **5 В** платы. От аккумулятора Flipper выход включается через **Home → вниз → 5V**. С питающим USB пин 1 получает напряжение напрямую от кабеля.

[Схемы и файлы KiCad](https://github.com/WildBoar-Lab/WildBoar-Link/blob/main/docs/hardware/assembly.md)

## Первая проверка сети

Открой **Wi-Fi Networks**, запусти поиск, выбери свою сеть и нажми **OK**. Введи пароль при запросе. После получения IP нажми **OK** ещё раз и выбери **Ping gateway** в **Network Tools**.
