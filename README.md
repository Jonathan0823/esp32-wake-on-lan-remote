<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
    <img alt="ESP32 WoL Remote: wake your PC from Telegram, MQTT or a web dashboard" src="docs/assets/banner-light.svg" width="100%">
  </picture>
</p>

> [!IMPORTANT]
> **Looking for voice control?** This project continues as **[ESP32 PC Remote](https://github.com/Jonathan0823/esp32-pc-remote)**. It adds offline “Jarvis” voice commands, a Windows companion for media and custom actions, and LAN OTA updates, on an ESP32-S3. This repository stays available for plain ESP32 boards with Telegram, MQTT and the dashboard.

<p align="center">
  <b>Turn on your gaming or home PC from Telegram, MQTT, or a private web dashboard.</b><br>
  No port forwarding, no cloud subscription, any ESP32 board.
</p>

<p align="center">
  <a href="https://github.com/Jonathan0823/esp32-wake-on-lan-remote/actions/workflows/ci-firmware.yml"><img alt="Firmware CI" src="https://img.shields.io/github/actions/workflow/status/Jonathan0823/esp32-wake-on-lan-remote/ci-firmware.yml?branch=main&label=firmware%20CI"></a>
  <img alt="Board: ESP32" src="https://img.shields.io/badge/board-ESP32-555">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue"></a>
</p>

<p align="center">
  <a href="#quickstart">Quickstart</a> •
  <a href="docs/getting-started.md">Full setup guide</a> •
  <a href="#documentation">Docs</a> •
  <a href="https://github.com/Jonathan0823/esp32-pc-remote">Voice version</a>
</p>

<p align="center">
  <img src="docs/demo.gif" width="240" alt="Web dashboard showing PC wake controls and status">
</p>

## Why ESP32 WoL Remote

Useful for gaming PCs, Moonlight/Sunshine streaming, home labs, and desktops that normally stay powered off. An ESP32 stays on your home network and sends the Wake-on-LAN magic packet when you ask.

- **No port forwarding.** Telegram and MQTT provide the remote path; the PC needs no public IP.
- **Any ESP32.** Every board supported by the `esp32:esp32` Arduino core works.
- **Recovers on its own.** A watchdog and WiFi reconnect backoff bring it back after a hang or a dropped connection.

## Features

- ⏻ **Wake your PC** with a confirmation step, or immediately with force mode.
- 🟢 **Check PC status** with a TCP probe.
- 🩺 **Diagnose the ESP32**: reset reason, heap, WiFi RSSI, uptime, and poll health.
- 💬 **Telegram bot** with `/wake`, `/status`, `/ping` and `/reboot`.
- 📡 **MQTT control** with TLS, retained state, replies, and events.
- 🌐 **Private web dashboard** over MQTT WebSocket, deployable to Cloudflare Pages behind Cloudflare Access.
- 📈 **Grafana Cloud Loki** for important health events, optionally.

## How it works

```mermaid
flowchart LR
    Telegram[Telegram] --> ESP32[ESP32 on your LAN]
    MQTT[MQTT] --> Dashboard[Web dashboard]
    Dashboard --> MQTT
    MQTT --> ESP32
    ESP32 --> WOL[Wake-on-LAN magic packet]
    WOL --> PC[Gaming or home PC]
```

The ESP32 must remain connected to your local network.

## ESP32 WoL Remote and ESP32 PC Remote

| | ESP32 WoL Remote | [ESP32 PC Remote](https://github.com/Jonathan0823/esp32-pc-remote) |
|---|:---:|:---:|
| Wake-on-LAN from Telegram and MQTT | ✓ | ✓ |
| Private web dashboard | ✓ | ✓ |
| Grafana Cloud logging | ✓ | ✓ |
| Offline “Jarvis” voice commands | | ✓ |
| Windows companion for media and custom actions | | ✓ |
| LAN OTA firmware updates | | ✓ |
| Board | any ESP32 | ESP32-S3 N16R8 + I2S microphone |
| Build tool | Arduino CLI | PlatformIO |

If you want voice control or Windows actions, use [ESP32 PC Remote](https://github.com/Jonathan0823/esp32-pc-remote).

## Quickstart

You need any ESP32, a PC that already wakes from another Wake-on-LAN tool ([setup guide](docs/wake-on-lan.md)), [Arduino CLI](https://arduino.github.io/arduino-cli/), and a bot token from [@BotFather](https://t.me/BotFather).

```bash
arduino-cli core update-index && arduino-cli core install esp32:esp32
cp config.example.h config.h   # set WiFi, BOT_TOKEN, PC_MAC, PC_IP and WOL_BCAST
arduino-cli compile --fqbn esp32:esp32:esp32 .
arduino-cli upload --fqbn esp32:esp32:esp32 -p /dev/ttyUSB0 .
```

Open your bot in Telegram and send `/help`, then `/wake`. Every setting, the Telegram commands, and MQTT-only setup are in the [full setup guide](docs/getting-started.md).

## Requirements and limitations

- Any ESP32 board supported by the `esp32:esp32` Arduino core
- `PubSubClient` if MQTT is enabled
- Wake-on-LAN must work from the same LAN before using this project
- The ESP32 needs power and WiFi while the PC is off
- The dashboard requires an MQTT broker with WebSocket support

> **Security:** Dashboard `VITE_*` credentials are embedded in the browser bundle and can be inspected by anyone who can access the site. Use Cloudflare Access and a dedicated MQTT user with restricted topic ACLs.

## Documentation

| Guide | Use it for |
| --- | --- |
| [Getting started](docs/getting-started.md) | Flashing, configuration, Telegram commands, dashboard and logging |
| [Wake-on-LAN setup](docs/wake-on-lan.md) | Making the PC wake from the LAN first |
| [Telegram](docs/telegram.md) | Bot creation and commands |
| [MQTT](docs/mqtt.md) | Broker settings, topics, and command payloads |
| [Dashboard](dashboard/README.md) | Cloudflare Pages, Access, environment variables, and MQTT ACLs |
| [Grafana](docs/grafana.md) | Optional cloud logging |
| [Troubleshooting](docs/troubleshooting.md) | What to check when the PC, bot, or broker doesn't respond |

## Contributing

Issues and pull requests are welcome. Keep `config.h` out of commits. See [CONTRIBUTING](CONTRIBUTING.md).

## License

[MIT](LICENSE). If this project helps you, consider [starring the repository](https://github.com/Jonathan0823/esp32-wake-on-lan-remote). ⭐
