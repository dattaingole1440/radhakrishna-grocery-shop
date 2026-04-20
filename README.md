# 🙏 राधाकृष्ण किराणा दुकान (Radhakrishna Grocery Shop)

A professional, responsive grocery shop management application built with a spiritual Radha-Krishna theme.

![Login Page](assets/radha-krishna.png)

## ✨ Features

- 📊 **Dashboard** — Sales analytics, charts, low stock alerts
- 📦 **Stock Management** — Add/edit/delete products with 58+ Marathi suggestions
- 🛒 **New Sale (Billing)** — Autocomplete product search, bill builder, stock deduction
- ⚡ **Bulk Sale** — Quick multi-row sale entry with batch processing
- 📈 **Reports** — Monthly, yearly, and product-wise reports with Chart.js
- 🔐 **Secure Login** — Owner authentication
- 📱 **PWA Ready** — Installable on mobile, works offline
- 📲 **Android APK** — Built with Capacitor

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Structure | HTML5 |
| Styling | Vanilla CSS (variables, grid, flexbox) |
| Logic | Vanilla JavaScript (ES6+) |
| Charts | Chart.js (CDN) |
| Icons | Font Awesome 6 (CDN) |
| Fonts | Google Fonts — Poppins + Playfair Display |
| Storage | localStorage (JSON) |
| Mobile | Capacitor (Android APK) |

## 🚀 Getting Started

### Run Locally
```bash
# No build step needed! Just serve the files:
npx http-server . -p 8080

# Open http://localhost:8080
```

### Login Credentials
- **Username:** `owner`
- **Password:** `1234`

### Build Android APK
```bash
npm install
npx cap copy android
cd android
./gradlew assembleDebug
# APK at: android/app/build/outputs/apk/debug/app-debug.apk
```

## 📁 Project Structure

```
├── index.html          — Main SPA shell (Marathi UI)
├── css/style.css       — Complete design system
├── js/
│   ├── app.js          — Router, auth, navigation
│   ├── storage.js      — localStorage CRUD
│   ├── dashboard.js    — Analytics & charts
│   ├── stock.js        — Stock management
│   ├── sale.js         — Billing system
│   ├── bulksale.js     — Quick bulk sale
│   └── reports.js      — Monthly/yearly reports
├── assets/             — Icons & images
├── manifest.json       — PWA manifest
├── sw.js               — Service worker (offline)
└── android/            — Capacitor Android project
```

## 🎨 Design

- **Color Palette:** Deep Krishna Blue + Gold accents
- **Typography:** Playfair Display (headings) + Poppins (body)
- **UI:** Glassmorphism, micro-animations, responsive layout
- **Language:** Marathi (मराठी)

## 📄 License

MIT License — Free to use and modify.

---

**जय श्री राधाकृष्ण! 🙏**
