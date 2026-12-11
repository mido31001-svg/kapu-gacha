<p align="center"><img src="assets/icon.png" alt="Kapu Gacha icon" width="128" height="128"></p>

<h1 align="center">Kapu Gacha</h1>

<p align="center">Spin for a new hobby mission</p>

Got a free morning on your day off but no idea what to do? Spin the capsule machine with Kapu, the gacha fairy, and get "today's mission": a small way to try a new hobby.

Pick your mood and your time
- 4 moods: Go outside, Relax at home, Make something, Tasty food
- 3 time options: 1 hour, half day, full day
- Skip the mood and Kapu will choose for you

Mission cards
- Each hobby comes as a mission with a 3-step to-do list
- Check every step and tap "I did it!" to earn a stamp
- Not feeling it? Try a different mission
- 20 missions, from photo walks and watercolor sketches to pour-over coffee

Golden rare capsules
- Every now and then a gold capsule appears. Clear its rare mission to earn a gold stamp

Your stamp book
- See your stamps, how many hobbies you've tried, missions cleared and gold stamps
- Tap a stamp to see when you first cleared it and how many times
- Your records are saved on your phone

Soft mint and pink pastels, with Kapu cheering you on. Switch between Japanese and English anytime.

For anyone who wants a fresh idea for their day off, or is looking for a new hobby.

## Links

- Website: https://mido31001-svg.github.io/kapu-gacha/
- Privacy policy: https://mido31001-svg.github.io/kapu-gacha/privacy.html
- Android APK (built by GitHub Actions): https://github.com/mido31001-svg/kapu-gacha/releases/latest
- Store checklist (in Japanese): [STORE_CHECKLIST.md](STORE_CHECKLIST.md)

## Run it

```bash
npm install
npx expo start          # scan the QR code with Expo Go (iPhone / Android)
npx expo start --web    # or open it in a browser
```

Built with [Expo](https://expo.dev) SDK 58 (React Native). App ID: `io.github.mido31001svg.kapugacha`.

## What is in this repository

| Path | What it is |
| --- | --- |
| `App.js` | The app |
| `app.json`, `locales/` | Name (English / Japanese), app ID, icon, splash |
| `assets/` | Icon (1024×1024), Android adaptive icon, splash image, favicon |
| `store.config.json` | App Store text for [EAS Metadata](https://docs.expo.dev/eas/metadata/) (English / Japanese) |
| `store/screenshots/` | Store screenshots, taken by the *Store screenshots* workflow |
| `docs/` | Website and privacy policy (GitHub Pages) |
| `.github/workflows/android-apk.yml` | Builds an APK (`expo prebuild` → `gradlew assembleRelease`) and publishes it on Releases. Runs only when asked (a `build-apk-*` tag, or "Run workflow") |
| `.github/workflows/ios-eas.yml` | EAS Build + Submit to App Store Connect. Does nothing until the secrets are set |
| `eas.json`, `store/apple.json` | EAS and App Store Connect settings |

Made by [@mido31001-svg](https://github.com/mido31001-svg) with AI Chat Studio.
