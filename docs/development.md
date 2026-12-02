# Development and contributing

## Build from source

Install [uFBT](https://github.com/flipperdevices/flipperzero-ufbt), then select the SDK matching your firmware. The example uses the official release SDK.

```sh
git clone https://github.com/WildBoar-Lab/WildBoar-Lab.git
cd WildBoar-Lab
ufbt update --channel release
ufbt
sh tests/run.sh
```

The output is `dist/wildboar_lab.fap`. Run `ufbt launch` to install and launch on a connected device.

## Report an issue

Include the app version, firmware and API, steps to reproduce, and expected behavior. Open an [upstream issue](https://github.com/WildBoar-Lab/WildBoar-Lab/issues).
