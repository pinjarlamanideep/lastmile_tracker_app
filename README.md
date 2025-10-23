# 🚀 LastMileTracker

## Overview
**LastMileTracker** is a cross-platform mobile application built with **React Native** and **Expo**, designed to simplify last-mile delivery tracking for customers and delivery agents.

The app supports **iOS, Android, and Web**, offering real-time location tracking, delivery code verification, and role-based access for users and delivery personnel.

---

## 🛠️ Tech Stack
- **Frontend:** React Native + Expo Router  
- **Backend:** Node.js + Express + MongoDB + JWT Authentication  
- **Language:** TypeScript  
- **State Management:** React Query  
- **Icons:** Lucide React Native  

---

## 📱 Features
- User & Delivery Boy login system  
- Real-time delivery status tracking on a map  
- Secure authentication using JWT  
- Simple, responsive, and modern UI  
- Cross-platform compatibility (Android, iOS, Web)

---

## 🧩 Project Structure
```
├── app/                 # Screens and navigation
├── assets/              # Images and static assets
├── backend/             # Express + MongoDB API server
├── constants/           # Config and constants
├── package.json         # Project dependencies
└── tsconfig.json        # TypeScript configuration
```

---

## ⚙️ Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/pinjarlamanideep/Lastmiletracker_app.git
cd lastmile
```

### 2. Install Dependencies
```bash
npm install
```
or (if using Bun)
```bash
bun install
```

### 2. Prepare environment

1. Copy `.env.example` to `.env` and fill in values (do NOT commit `.env`):

```bash
cp .env.example .env
```

On Windows PowerShell use:

```powershell
Copy-Item .env.example .env
```

2. Update `app.json` (for standalone builds) or set environment variables for Expo to pick up Google Maps keys.

### 3. Run the App (frontend)

- For web:
  ```bash
  npm run web
  ```
- For mobile (Expo):
  ```bash
  npm start
  ```
  Then scan the QR code in **Expo Go** app.

### 4. Configure Google Maps

Get API keys and enable required APIs in Google Cloud Console:

- Maps SDK for Android
- Maps SDK for iOS
- Places API
- Directions API

Create API keys for Android and iOS and restrict them (recommended).

Configure keys in `app.json` (used for native builds) or via Expo config plugins:
```json
{
  "expo": {
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "YOUR_ANDROID_API_KEY"
        }
      }
    },
    "ios": {
      "config": {
        "googleMapsApiKey": "YOUR_IOS_API_KEY"
      }
    }
  }
}
```

Store keys in `.env` and do NOT commit them. Add placeholders to `.env.example` and copy to `.env` as shown above.

### 5. Run Backend (if included)

```bash
cd backend
npm install
npm run dev
```

Make sure to set your `.env` file in `backend/` (or root if shared) with:

```env
MONGO_URI=<your_mongodb_connection_string>
JWT_SECRET=<your_secret_key>
```

### 5. Update frontend API URL (important for device testing)

When running the frontend on a physical phone (Expo Go) or on emulators, you must point the frontend to your PC's backend address.

- Edit `constants/api.ts` and set `API_URL` to the correct address for your environment. Examples:

  - Physical device on same Wi‑Fi as your PC:
    ```ts
    export const API_URL = 'http://<your-pc-lan-ip>:5000'; // e.g. http://10.35.87.47:5000
    ```

  - Android emulator (default Android emulator):
    ```ts
    export const API_URL = 'http://10.0.2.2:5000';
    ```

  - iOS simulator or web on same machine:
    ```ts
    export const API_URL = 'http://localhost:5000';
    ```

- After changing `constants/api.ts`, restart the Expo dev server (clear cache if needed):
  ```bash
  npx expo start -c
  ```

If your device can't reach the backend, check your PC firewall settings and ensure port 5000 is open for your private network.

#### Auto-detect your PC IP (convenience)

There's a helper script that detects your machine's LAN IPv4 and updates `constants/api.ts` automatically. Run it before starting the app on a device:

```bash
npm run set-api-url
# or to override port:
npm run set-api-url -- 4000
```

This writes the detected URL into `constants/api.ts` so the app on your phone can connect to the backend without manual edits.

---

## Pre-push checklist

Before pushing to GitHub, verify the following:

- `.env` is not committed (check `git status`).
- `.env.example` contains only placeholders and no real secrets.
- `app.json` contains placeholder API keys (do not push real keys).
- `package.json` scripts work locally: `npm start`, `npm run web`.
- Backend starts: `cd backend && npm run dev`.
- Run TypeScript check: `npx tsc --noEmit`.
- Run backend tests (optional): `cd backend && npm test`.

If all good, commit and push:

```bash
git add .
git commit -m "chore: prepare repo for public release (docs, env examples)"
git push origin main
```

## 🧠 Future Enhancements
- Push Notifications  
- In-app Payments  
- Delivery route optimization  
- Custom analytics dashboard  

---

## 🧑‍💻 Author
**Manideep Pinjarla**  
Passionate about building full-stack and AI-powered mobile applications.
