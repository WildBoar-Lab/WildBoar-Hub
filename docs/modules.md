# Module guides

## BoarCalc

Up and Down select a field. Press OK to edit, Left or Right to select a digit and Up or Down to change it. For a DC load drawing 2 A at 12 V, use the power formula: P = V × I = 24 W.

## BoarRF

Press OK from the tab bar to start. Left and Right tune by 25 kHz. Up and Down select presets. Hold Up to switch bandwidth. OK cycles RSSI tone, OOK pulses and mute. Hold Down to log or hold OK to save the channel.

For broadcast FM, select Radio on the tab bar and hold OK. The RDA5807M uses its own audio output. See the [wiring guide](./projects/wildboar-lab/readme#broadcast-fm-with-an-external-receiver).

## BoarScan

Select a source with Left or Right. Adjust the threshold with Up and Down. Press OK after a hit to open it in Radio. Back resumes that scan. Hold OK to toggle automatic logging.

## BoarLog

Browse entries with Up and Down. Press OK to open the channel in Radio. The CSV includes the local time, frequency in Hz, RSSI, source and bandwidth.

## BoarMemory

Save up to eight frequency and bandwidth pairs. Press OK to open the selected slot or hold OK to delete it.

## BoarBook

Use Left and Right to browse formulas and notes.

## BoarGPIO

Use an ADC-capable pin (2, 3, 4, 7, 15 or 16) and common ground. Keep the input in the 0–2.048 V DC range. Choose the pin while stopped and press OK, then confirm the connection with OK to start. OK stops sampling and disarms the probe.
