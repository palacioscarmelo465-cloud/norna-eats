# Norna Eats & Delivery

A standalone React + Vite food ordering and delivery demo. The app opens directly to the storefront and does not require Google sign-in, Google authentication, Gemini, or a Google Maps API key.

## Run locally

Prerequisite: Node.js

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:3000).

The delivery tracking screen uses a built-in route illustration and does not require an external maps account.

## Install on your phone (PWA)
1. Create a GitHub repo, upload all these files (including the hidden `.github` folder), branch `main`.
2. Repo Settings → Pages → Source: **GitHub Actions**. Wait ~2 min for the "Deploy" action.
3. Open the Pages link on your phone. Android Chrome: menu → **Install app**. iPhone Safari: Share → **Add to Home Screen**.

## Build the APK (Android)
1. Upload all files (including the hidden `.github` folder) to a new GitHub repo, branch `main`.
2. Open the **Actions** tab → "Build Android APK" (runs automatically; ~5-8 min).
3. Open the finished run → **Artifacts** → download `norna-eats-apk` (a zip containing `app-debug.apk`).
4. Unzip, copy the APK to your phone, tap it, and allow "Install unknown apps" when asked.
