# MQTT control

MQTT is optional. Configure these values in `config.h` to enable MQTT over TLS, normally on port `8883`:

- `MQTT_BROKER`
- `MQTT_PORT`
- `MQTT_USER`
- `MQTT_PASS`
- `MQTT_BASE_TOPIC` (for example, `home/pc-remote/desktop-01`)

Install the MQTT library if you enable it:

```bash
arduino-cli lib install PubSubClient
```

Topics under `MQTT_BASE_TOPIC`:

| Topic           | Retain | Purpose                    |
| --------------- | ------ | -------------------------- |
| `/availability` | Yes    | ESP32 online/offline state |
| `/state`        | Yes    | Latest ESP32 and PC status |
| `/cmd`          | No     | Action commands            |
| `/reply`        | No     | Command replies            |
| `/event`        | No     | One-time events            |
| `/log`          | No     | Live debug logs            |

Commands on `/cmd`:

```text
ping
wake_request
wake_confirm
reboot_request
reboot_confirm
```

`wake_request` accepts `force: true` to skip confirmation. `/state` is refreshed when values change and every 60 seconds, and includes `pc_online` and `pc_status`.

Example wake request:

```json
{
  "id": "wake-001",
  "cmd": "wake_request",
  "target": "desktop-pc",
  "force": true,
  "expires_in_s": 30,
  "ts": 1783586658
}
```

If Telegram and MQTT are both configured, both control paths remain available.
