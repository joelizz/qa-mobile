# qa-mobile

[![CI](https://github.com/joelizz/qa-mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/joelizz/qa-mobile/actions/workflows/ci.yml)

A study project: mobile web tests with **WebdriverIO** and **Appium** (UiAutomator2 driver), on Chrome inside an **Android emulator**. The app under test is [qa-lab-app](https://github.com/joelizz/qa-lab-app), a small fictional order shop.

> **The tests are meant to run on GitHub Actions.** They need an Android emulator with hardware acceleration, so `npm install && npm test` alone is not enough. The workflow creates the emulator, starts the app and runs the suite. To run them on your machine, see below.

## What is covered

| Flow | File |
|---|---|
| Login, valid and invalid | `test/specs/login.spec.ts` |
| Order is `CONFIRMED` after background processing | `test/specs/orders.spec.ts` |
| Cancel an order, and it stays cancelled | `test/specs/orders.spec.ts` |
| The system keyboard opens and takes part of the visible page | `test/specs/device.spec.ts` |
| Turning the phone goes from one column to two and keeps the cart | `test/specs/device.spec.ts` |

The last two need a device: browser emulation has no system keyboard and no screen to turn.

## Run it on your machine

You need, besides Node 24.15 or newer:

- a JDK and the Android SDK, with `ANDROID_HOME` and `JAVA_HOME` set;
- an emulator with Chrome, already booted: a `google_apis` image, not `default` or `atd`. CI uses API 35 on a Pixel 7 profile;
- [qa-lab-app](https://github.com/joelizz/qa-lab-app) cloned next to this repository and installed (or set `APP_DIR`).

```sh
npm install
npm run app   # starts the app; keep it running
npm test      # in another terminal; starts Appium by itself
```

Without an emulator you can still run `npm run typecheck`.

| Variable | Default | Meaning |
|---|---|---|
| `BASE_URL` | `http://10.0.2.2:5173` | Where the device finds the app. `10.0.2.2` is the host machine seen from the emulator. |
| `APP_DIR` | `../qa-lab-app` | Folder of the app started by `npm run app` |
| `PROCESSING_DELAY_MS` | `8000` | How long an order stays in `PROCESSING` |

## Reports

Each run writes to `reports/`: JUnit results, the Appium log and a screenshot of each failed test. On CI they are in the `reports` artifact, with the app log.

## Notes

- No fixed sleeps: asynchronous states are awaited with retrying assertions or `waitUntil`.
- Appium downloads the Chromedriver that matches the Chrome on the emulator. It counts as an insecure feature, so it is enabled for this driver only, on a server that listens on `127.0.0.1`.
- The demo user is an example value, not a secret (`test/users.ts`).

Design notes, in Portuguese: [`docs/EXPLICA.md`](docs/EXPLICA.md).
