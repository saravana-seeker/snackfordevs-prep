# Play Store & Android Build Notes

Log every Android build, signing, ProGuard/R8, or Play Console step or fix below.

## Release Log

| Version | Version Code | Date | Track | Notes |
| ------- | ------------ | ---- | ----- | ----- |
| 1.0.0 | 1 | 2026-12-27 | Dev / Phase 1 | Implemented Warm Slate theme, MMKV v4 persistence (`createMMKV`), 30 SDE-2 flashcards (JS/React/RN), Reanimated v4 3D flip card, and Home/Study/Summary navigation. |
| 1.0.0 | 1 | 2026-12-27 | Dev / Phase 1.5 | Added `react-native-gesture-handler` v3 (`GestureHandlerRootView`), NotebookLM-style stacked card deck, UI-thread swipe-to-rate with `scheduleOnRN`, directional indicators, and Undo support. |
| 1.0.0 | 1 | 2027-01-02 | Dev / Phase 2 | Renamed display name to `SnackForDev` (`strings.xml`, `app.json`, `HomeScreen.tsx`, `docs/index.html`, `feature-graphic-1024x500.png`), added AndroidX SplashScreen (`androidx.core:core-splashscreen:1.2.0`, `ic_splash_logo.xml`, `Theme.App.Starting`, `installSplashScreen()` before `super.onCreate(null)`), confirmed `AD_ID` removal (`tools:node="remove"`), and verified 16 KB ELF LOAD alignment check in `build-release-aab`. |

## Phase 2 — Release Keystore, GitHub Secrets & Privacy Policy Setup

### 1. Generate Upload Keystore (run locally once; keep backup safe)

Never commit `*.keystore` files to Git (`.gitignore` already excludes them).

```bash
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore snackfordevs-upload.keystore \
  -alias snackfordevs-upload \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

### 2. Base64-Encode the Keystore

**macOS:**
```bash
base64 -i snackfordevs-upload.keystore | tr -d '\n' | pbcopy
```

**Linux:**
```bash
base64 -w 0 snackfordevs-upload.keystore
```

### 3. Required GitHub Actions Secrets

Add all 4 secrets under **Repository Settings → Secrets and variables → Actions**:

| Secret Name | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Base64 output from step 2 (single line, no whitespace) |
| `RELEASE_STORE_PASSWORD` | Keystore password chosen during `keytool` |
| `RELEASE_KEY_ALIAS` | `snackfordevs-upload` (or the `-alias` you used) |
| `RELEASE_KEY_PASSWORD` | Key password chosen during `keytool` (same as store password for PKCS12) |

The `build-release-aab` workflow fails fast if any of these 4 secrets are missing, preventing accidental debug-signed `.aab` builds. After `bundleRelease`, it verifies `app-release.aab`, `mapping.txt`, and `native-debug-symbols.zip` exist and checks every `base/lib/arm64-v8a/*.so` binary for **16 KB (`0x4000`)** ELF `LOAD` segment alignment.

### 4. GitHub Pages Privacy Policy Checklist (`/docs`)

- [ ] Replace `support@snackfordevs.dev` in `docs/index.html` if you use a different Play Console contact email (currently `support@snackfordev.app`).
- [ ] In GitHub: go to **Settings → Pages**.
- [ ] Under **Build and deployment**, set **Source** to **Deploy from a branch**.
- [ ] Select **Branch**: `main`, **Folder**: `/docs`, then click **Save**.
- [ ] Verify the live URL (`https://<github-username>.github.io/snackfordevs-prep/`) loads cleanly on mobile and desktop.
- [ ] Paste that URL into **Google Play Console → App content → Privacy policy**.

### 5. Play Console Store Assets Ready in `docs/store-assets/`

- `docs/store-assets/icon-512x512.png` — 512×512 full-bleed `#2563EB` icon with white `</>` emblem.
- `docs/store-assets/feature-graphic-1024x500.png` — 1024×500 `#0F172A` / `#2563EB` banner.

