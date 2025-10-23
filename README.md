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
git clone https://github.com/pinjarlamanideep/lastmiletracker-frontend.git
cd lastmiletracker-frontend
```

### 2. Install Dependencies
```bash
npm install
```
or (if using Bun)
```bash
bun install
```

### 3. Run the App
- For web:
  ```bash
  npm run web
  ```
- For mobile (Expo):
  ```bash
  npm start
  ```
  Then scan the QR code in **Expo Go** app.

### 4. Run Backend (if included)
```bash
cd backend
npm install
npm run dev
```
Make sure to set your `.env` file with:
```
MONGO_URI=<your_mongodb_connection_string>
JWT_SECRET=<your_secret_key>
```

---

## 🧠 Future Enhancements
- Push Notifications  
- In-app Payments  
- Delivery route optimization  
- Custom analytics dashboard  

---

## 🧑‍💻 Author
**Manideep Pinjarla**  
Passionate about building full-stack and AI-powered mobile applications.
