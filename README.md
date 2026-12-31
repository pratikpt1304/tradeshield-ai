<p align="center">
  <img src="public/icon-512.png" alt="TradeShield AI Logo" width="96" height="96" />
</p>

<h1 align="center">TradeShield AI</h1>

<p align="center">
  <strong>AI-Powered Currency Risk Calculator &amp; Behavioural Protection Platform</strong><br />
  <em>NISM Ideathon 2026 · Informed Investing &amp; Investor Behaviour</em>
</p>

<p align="center">
  <a href="https://tradeshield-ai-2k26.web.app">
    <img src="https://img.shields.io/badge/Live_Demo-tradeshield--ai--2k26.web.app-0A6CFF?style=for-the-badge&logo=firebase&logoColor=white" alt="Live Demo" />
  </a>
  <img src="https://img.shields.io/badge/React_19-TypeScript-3178C6?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_v4-Glass_UI-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Firebase-Spark_Free_Plan-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase" />
  <img src="https://img.shields.io/badge/PWA-Installable-7C3AED?style=for-the-badge" alt="PWA Ready" />
</p>

---

## Overview

**TradeShield AI** is an investor-education and paper-trading companion built for retail participants learning currency derivatives. Instead of hype, tips, or live order execution, it puts a **structured Risk & Behaviour Check** before every simulated trade:

- **Plain TypeScript deterministic maths** calculates exact INR planned loss, reward, risk-to-reward ratio, notional exposure, and illustrative margin using verified **NSE currency derivative specifications**.
- **Rule-based behavioural indicators** flag FOMO, urgency, position size increases after losses, cooling-off breaches, and daily loss/exposure limits — always showing factual evidence (indicators, not clinical diagnoses).
- **Risk & Behaviour Receipts** export cleanly as client-side PDFs (`jsPDF`) and sync **in real time across devices** using Firebase Authentication + Cloud Firestore (`onSnapshot`).
- **AI only explains — never calculates or overrides limits.** Works offline, with AI off, and on the free Firebase **Spark** plan.

> **Important:** TradeShield AI is strictly for **education and paper trading only**. It places no real orders, promises no profits, predicts no prices, and includes no broker or offshore platform links.

---

## Live Demo & Judge Preview

- **App URL:** https://tradeshield-ai-2k26.web.app
- **Judge Demo Mode:** Click **`Try Judge Demo`** on the Landing or Login page for an instant, isolated preview session (zero sign-up required; does not touch real user data).
- **Real Accounts:** Sign in with **Email/Password** or **Google** — every real account starts completely empty (zero fake data) and syncs live across devices via Cloud Firestore.

---

## Screenshots

### 3D Animated Landing Page
<p align="center">
  <img src="docs/screenshots/hero-3d-dark.jpg" alt="TradeShield AI 3D Landing Page" width="100%" />
</p>

### Risk & Behaviour Check — Light Theme (Default) & Dark Theme
<table>
  <tr>
    <td align="center">
      <img src="docs/screenshots/check-light.jpg" alt="Risk & Behaviour Check - Light Mode" width="100%" /><br />
      <sub><strong>Light Mode (Default)</strong> — Risk:Reward gauge, limit progress bars, lot stepper &amp; sticky Save Receipt</sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/check-dark.jpg" alt="Risk & Behaviour Check - Dark Mode" width="100%" /><br />
      <sub><strong>Dark Mode</strong> — Apple-inspired frosted glass &amp; live behavioural caution cards</sub>
    </td>
  </tr>
</table>

---

## Key Features

| Module | What It Does |
| :--- | :--- |
| **Check (Home)** | Single-screen risk engine for 7 NSE pairs (`USD/INR`, `EUR/INR`, `GBP/INR`, `JPY/INR` per 100 JPY, `EUR/USD`, `GBP/USD`, `USD/JPY`). Live INR loss/reward, **Reverse Position Sizer** (`Risk ₹ → safe whole lots`), visual Risk:Reward bar, circular **Ring Meters**, lot stepper, interactive **Simulated / Historical CSV Price & Levels Chart**, transparent multi-step AI loading bar, and sticky **`Save receipt`** with floating toast. |
| **Journal** | Real-time Firestore-synced list of Risk &amp; Behaviour Receipts, one-tap outcome (`Win`, `Loss`, `Breakeven`, `Open`, `Skipped`) &amp; emotion updates, CSV import (user files only), receipt modal, smooth delete-collapse animation, and client-side **PDF export**. |
| **Insights** | Open notional exposure bar chart by currency pair, paper drawdown line chart (`Recharts`), **What-If Gap &amp; Losing-Streak Simulator**, KPI strip, and behaviour indicator counts. |
| **Learn (Risk Playbook)** | Apple Books–style **8-chapter Risk Playbook** with focused reader view, micro-quizzes, **Firestore-synced reading progress (`X / 8`)**, interactive **Pre-Trade Safety Checklist (`X / 5`)**, searchable **108-term Forex Glossary** (7 categories), and **18 grouped Official Reference Library sources** (`RBI & FEMA`, `SEBI & NISM`, `Exchanges & Benchmarks`, `Global & Education`). |
| **ShieldBot Help Assistant** | Floating glass **Help & Support chatbot** available on every page — answers app how-to doubts, searches the **108-term glossary** offline, shares official **SEBI SCORES / RBI Alert List** helpline links, uses Gemini when enabled with instant built-in fallback, and refuses buy/sell tips. |
| **Profile &amp; Settings** | Executive investor profile hero card with live **Limit-Safe Rate %**, zero-flash theme wipe (`Light` default / `Dark` / `System`), daily loss / exposure / trade-count limits, cooling-off timer, AI toggle, and Firebase Auth controls. |
| **Auth &amp; Security** | Smooth curved **sliding Sign In / Create Account animation**, Google Sign-In, Email/Password auth, password visibility toggle, and strict per-user Firestore Security Rules. |
| **PWA &amp; Performance** | Installable Progressive Web App with sculpted shield icons (`192×192`, `512×512`), `manifest.webmanifest`, service worker, and Vite `manualChunks` code-splitting (zero `>500 kB` chunk warnings). |

---

## Architecture

```mermaid
flowchart LR
  U["User (Web / PWA)"] --> UI["React 19 + TypeScript + Tailwind v4"]
  UI --> CALC["Deterministic Risk Engine\n(src/lib/calc.ts)"]
  UI --> BEH["Behaviour Flag Engine\n(src/lib/behaviour.ts)"]
  UI --> PDF["Client-side PDF Generator\n(jsPDF)"]
  UI --> AUTH["Firebase Auth\n(Email / Google)"]
  UI --> FS["Cloud Firestore\n(Real-time onSnapshot)"]
  UI --> AI["Firebase AI Logic\n(Gemini + Template Fallback)"]
```

### Data Isolation & Security
- **Cloud Firestore single source of truth:** Authenticated user data (`receipts`, `settings`, `meta`, `completedChapters`, `checklistItems`) syncs live via `onSnapshot` — only the UI theme preference (`light`/`dark`/`system`) is cached to prevent refresh flicker.
- **Strict Firestore Rules ([`firestore.rules`](firestore.rules)):** Default deny at root; authenticated users can read and write **only** their own documents under `users/{userId}/...` with field validation, bounded list sizes, and immutable receipt IDs/timestamps.
- **No secrets in git:** `.env.local`, `.firebaserc`, and `.firebase/` are excluded via `.gitignore`.

---

## Verified Contract Specifications

Configured in a single source of truth ([`src/config/instruments.ts`](src/config/instruments.ts)):

| Pair | Lot Size | Quote Unit | Tick Size | Trading Hours (IST) |
| :--- | ---: | ---: | ---: | :--- |
| `USD/INR` | 1,000 USD | 1 | ₹0.0025 | 09:00 – 17:00 |
| `EUR/INR` | 1,000 EUR | 1 | ₹0.0025 | 09:00 – 17:00 |
| `GBP/INR` | 1,000 GBP | 1 | ₹0.0025 | 09:00 – 17:00 |
| `JPY/INR` | 100,000 JPY | 100 JPY | ₹0.0025 | 09:00 – 17:00 |
| `EUR/USD` | 1,000 EUR | 1 | 0.0001 USD | 09:00 – 19:30 |
| `GBP/USD` | 1,000 GBP | 1 | 0.0001 USD | 09:00 – 19:30 |
| `USD/JPY` | 1,000 USD | 1 | 0.01 JPY | 09:00 – 19:30 |

---

## Getting Started Locally

```bash
# 1. Clone the repository
git clone https://github.com/pratikpt1304/tradeshield-ai.git
cd tradeshield-ai

# 2. Install dependencies
npm install

# 3. Configure Firebase environment variables
cp .env.example .env.local
# Fill in your Firebase Web App config (VITE_FIREBASE_*)

# 4. Run development server
npm run dev
```

### Verification Commands

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # ESLint
npm run test        # Vitest unit tests (12/12 passing: calc, reverse sizer, behaviour flags, CSV)
npm run build       # Production build (dist/)
```

---

## Indian Regulatory & Educational Disclaimer

Under FEMA, Indian residents may undertake forex transactions only with RBI-authorised persons and for permitted purposes on authorised electronic trading platforms or recognised stock exchanges.

- **TradeShield AI** is an **educational student innovation prototype** for the NISM Ideathon 2026.
- It is **not** a SEBI-registered investment adviser, broker, exchange, or portfolio manager.
- It does **not** connect to live brokers, offshore forex/CFD APIs, or payment rails.
- Slippage, market gaps, spread widening, financing, and FX moves can make actual losses larger than planned stop-loss estimates.

### Official Resources
- [RBI — Foreign Exchange Transactions FAQs](https://www.rbi.org.in/scripts/FS_FAQs.aspx?Id=146)
- [RBI — Forex Authorisation Information](https://www.rbi.org.in/scripts/bs_viewcontent.aspx?Id=624)
- [NSE — Currency Derivatives](https://www.nseindia.com/products-services/currency-derivatives)
- [NISM — Ideathon 2026](https://www.nism.ac.in/ideathon/)

---

<p align="center">
  © 2026 <strong>TradeShield AI</strong> · Designed &amp; Developed by <strong>Pratik Thorat and Team</strong><br />
  <sub>Built for NISM Ideathon 2026 · Education &amp; Behavioural Risk Awareness First</sub>
</p>
