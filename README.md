# 🚀 Realtime Firebase Chat App

A modern, fully responsive chat application built with **React**, **Vite**, and **Firebase**. Features secure Google authentication, instant real-time messaging via Firestore, live presence tracking, and a clean mobile-first UI.

## ✨ Features

- 🔐 **Google Authentication** – Secure & seamless login via Firebase Auth
- 💬 **Real-time Messaging** – Instant sync using Firestore `onSnapshot`
- 🟢 **Live Presence** – Accurate online/offline status with visibility & heartbeat tracking
- 📱 **Responsive UI** – Optimized for mobile, tablet, and desktop
- ⚡ **Vite Powered** – Lightning-fast dev server & optimized production builds
- 🔒 **Smart Conversation Routing** – Deterministic chat IDs prevent duplicate conversations
- 🎨 **Modern Design** – Clean, accessible interface with message bubbles, avatars, and status indicators

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite
- **Backend/Database:** Firebase (Authentication, Firestore)
- **Styling:** Custom CSS (Responsive, Mobile-First)
- **Deployment:** Netlify (CI/CD ready)

## 📦Project Structure

src/
├── firebase.js # Firebase initialization & exports
├── App.jsx # Main layout, auth state & presence logic
├── UserList.jsx # Real-time user list component
├── ChatWindow.jsx # Messaging UI & real-time listener
└── index.css # Global styles & responsive design

## Live Demo

https://chat-app-with-google.netlify.app/
