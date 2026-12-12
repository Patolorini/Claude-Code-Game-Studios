<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Workline Factory: native apps (Android and iPhone)

The browser game in `prototypes/fabbrica-cnc/` wrapped as a native app with **Capacitor 6**. The app carries
the whole game and its pictures inside it and plays offline.

| | Minimum | Phones from 2015 on |
|---|---|---|
| Android | 5.1 (API 22), Android System WebView 80 or later (updated from the Play Store) | Galaxy S6, Nexus 5X/6P, Moto G 3rd gen and later |
| iPhone / iPad | iOS 13 | iPhone 6s, 6s Plus, SE (1st gen) and later |

- App name **Workline Factory**, identifier **com.worklinefactory.game** (fixed once published to a store).
- Landscape only, full screen, the screen stays on while playing.
- If a phone's Android WebView is older than 80 (the game's JavaScript needs it), Capacitor shows a page
  asking to update "Android System WebView" instead of a broken game.

## Where the game comes from
`npm run web` builds the game's shareable copy (`.claude/scripts/one-shot-share.sh prototypes/fabbrica-cnc`,
which writes `prototypes/fabbrica-cnc/dist/`) and copies it into `www/`, the folder both apps load.
`www/` is a build output and is not committed. After any change to the game, run `npm run sync`.

Icons and splash screens: `assets/` (made from the game's own `site3.png`, the modern factory, on the menu's
dark blue), turned into every size by `npx capacitor-assets generate`.

## Android
Needs Java 17 and the Android SDK (platform 34, build-tools 34). Then:

```bash
npm install
npm run android:apk
```

The APK is `android/app/build/outputs/apk/debug/app-debug.apk`: copy it to the phone and open it
(allow "install unknown apps" for the file manager or browser you open it with).
For the Play Store, build a signed bundle in Android Studio: Build > Generate Signed Bundle / APK.

## iPhone (on a Mac with Xcode 15 or later and CocoaPods)

```bash
npm install
npm run sync
npx cap open ios
```

In Xcode: select the **App** target > Signing & Capabilities > choose your Team (a free Apple ID works for
your own iPhone, the app then runs for 7 days; a paid Apple Developer account for TestFlight and the
App Store). Plug in the iPhone, pick it at the top, press Run. The first time, on the iPhone:
Settings > General > VPN & Device Management > trust your developer certificate.

## Status
In progress: built and checked as described in `prototypes/fabbrica-cnc/evidence/changes.tsv` (iteration 122).
