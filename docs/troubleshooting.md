# Troubleshooting and FAQ

## The application will not open

Check the installed firmware against the target shown next to the FAP. Replace the file with the matching build.

## Radio is quiet

Enter the Radio tab with OK and check the selected sound mode. RSSI tone indicates signal strength. OOK mode plays demodulated pulses. The built-in receiver does not demodulate broadcast audio. For FM stations, use [External FM with an RDA5807M](./projects/wildboar-lab/readme#broadcast-fm-with-an-external-receiver).

## A scan missed a brief signal

Band sweeps sample at 250 kHz intervals and dwell at least 120 ms at each point. Try a shorter list of favorites when monitoring known channels.

## Where are my files?

The journal, favorites and settings live in `apps_data/wildboar_lab/` on microSD.
