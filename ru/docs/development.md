# Разработка и вклад

## Сборка из исходников

Установи [uFBT](https://github.com/flipperdevices/flipperzero-ufbt) и выбери SDK для своей прошивки. В примере используется официальный SDK.

```sh
git clone https://github.com/WildBoar-Lab/WildBoar-Lab.git
cd WildBoar-Lab
ufbt update --channel release
ufbt
sh tests/run.sh
```

Сборка появится в `dist/wildboar_lab.fap`. Команда `ufbt launch` установит и запустит приложение на подключённом устройстве.

## Сообщить об ошибке

Укажи версию приложения, прошивку и API, шаги воспроизведения и ожидаемое поведение. Создай [обращение в репозитории](https://github.com/WildBoar-Lab/WildBoar-Lab/issues).
