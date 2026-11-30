<div align="center">

# ⚡ Study Genie

### Your AI exam-prep hub: notes, quizzes, flashcards, past-paper insights, and notes built straight from your Google Classroom.

![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-state-orange)
![Gemini](https://img.shields.io/badge/Google_Gemini-AI-4285F4?logo=googlegemini&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-payments-0C2451?logo=razorpay&logoColor=white)

**🖥️ This is the frontend.** &nbsp;|&nbsp; **⚙️ Backend repo → [AI-exam-notes-backend](https://github.com/shreya09032006/AI-exam-notes-backend)**

</div>

<p align="center">🎬 <b>Demo video:</b> <a href="https://lnkd.in/p/dKKamrRB">Watch Study Genie in action</a></p>

![Dashboard](docs/screenshots/01-dashboard.png)

---

## ✨ What is Study Genie?

Study Genie turns the material students already have (a topic name, a syllabus, a teacher's PDF in Google Classroom, a scanned page, even last year's question papers) into **clean, exam-oriented study material in seconds**: structured notes, quizzes, flashcards, a last-minute revision sheet, and a prediction of what is likely to be asked.

Everything lives in one workspace, so the flow is simply:

```
Topic / Classroom material  →  Notes  →  Quiz  →  Flashcards  →  Revision  →  Exam
```

---

## 🚀 Features

| | Feature | What it does |
|---|---|---|
| 📝 | **AI Notes Generator** | Enter subject, topic and class, pick a depth (Detailed, etc.) and difficulty, and get structured notes with sections, key points, and exam-style answers. Tagged with a *Critical Yield* priority. |
| 🎓 | **Google Classroom import** | Connect your Classroom, pick one or more classes, tick posts and individual Drive files, and generate notes from *your teacher's own material*. Nothing ticked? Just type a topic and it searches all your classes. Notes appear on the same page. |
| 📄 | **Reads real-world files** | Google Docs / Slides / Sheets, text PDFs, **scanned PDFs, photos & screenshots (AI vision)**, PPTX and DOCX. |
| 🔥 | **Revision Mode / Exam Cram** | Flip one switch for a short revision summary and a *must-memorize* list of exam questions with answers. |
| 🧩 | **Interactive diagrams** | Flowcharts and decision diagrams are generated and rendered right inside the notes. |
| ❓ | **Quizzes** | One-click topic quiz (5 questions) with instant right/wrong feedback and an explanation for every answer. Scores are saved. |
| 🗂️ | **Flashcards** | 8-card decks per topic with flip-to-reveal, *Need Review* / *Mark Mastered*, and mastery progress. |
| 💬 | **Ask AI about this note** | A chat grounded in *your* note, so answers stay on topic. |
| 📚 | **My Library** | Every note, quiz and flashcard deck in one place, with tabs and search. |
| 📊 | **Past Paper Analyzer** | Upload up to 3 previous-year PDFs and get the most probable questions grouped by section (2 / 5 / 10 marks) with topic references and priority. |
| 💳 | **Credits & Pricing** | Credit-based usage, subscription plans, and secure checkout via Razorpay. |
| 🔐 | **Google Sign-In** | One-tap login with your Google account. |
| 🌗 | **Light / Dark / System theme** | Switch themes from the top bar. |
| 🛡️ | **Never-down AI** | If the main AI model is busy, a backup model takes over automatically. |

---

## 🖼️ Screenshots

| Notes | Revision / Exam Cram |
|---|---|
| ![Notes](docs/screenshots/02-notes.png) | ![Exam Cram](docs/screenshots/08-exam-cram.png) |

| Classroom → notes with diagrams | Ask AI about a note |
|---|---|
| ![Classroom diagram](docs/screenshots/07-classroom-diagram.png) | ![Ask AI](docs/screenshots/03-ask-ai.png) |

| Quiz | Flashcards |
|---|---|
| ![Quiz](docs/screenshots/04-quiz.png) | ![Flashcards](docs/screenshots/05-flashcards.png) |

| My Library | Past Paper Analyzer |
|---|---|
| ![Library](docs/screenshots/06-library.png) | ![Past papers](docs/screenshots/09-past-papers.png) |

![Past paper analysis](docs/screenshots/10-past-analysis.png)

---

## 🏆 Why it's different (USPs)

- **Built on *your* course material.** Most AI note tools know the topic; Study Genie reads what *your teacher actually posted* in Google Classroom (PDFs, slides, scans, photos) and writes notes from that.
- **One workspace, the whole study loop.** Notes, quiz, flashcards, revision sheet and Q&A chat come from the same material with one click each.
- **Exam-first format.** Critical-yield tags, answer breakdowns, must-memorize questions and mark-wise predictions instead of generic summaries.
- **Past-paper intelligence.** Turns old papers into a ranked list of what to study first.
- **Reliable by design.** Automatic AI fallback means students aren't blocked when one provider is slow or down.
- **Fair, simple pricing.** Pay with credits, with plans for a semester or a university.
- **Fast and light.** A single-page React app with a clean, distraction-free interface.

---

## 🧱 Tech stack

| Layer | Technology |
|---|---|
| UI | React, React Router, Tailwind CSS, Lucide icons |
| Build tool | Vite |
| State | Zustand |
| HTTP | Axios (with auth interceptor) |
| Diagrams | Mermaid |
| Auth | Google Identity Services (Sign-In + Classroom/Drive access tokens) |
| Payments | Razorpay Checkout |
| Hosting | Vercel (SPA rewrite via `vercel.json`) |
| Backend | Node.js, Express, MongoDB, Gemini + Groq → [see backend repo](https://github.com/shreya09032006/AI-exam-notes-backend) |

---

## 🔗 How the two repos fit together

```mermaid
flowchart LR
    U[Student] --> F[Frontend<br/>React + Vite]
    F -- REST + JWT --> B[Backend<br/>Node + Express]
    F -- Google token --> G[(Google Classroom<br/>& Drive)]
    B --> DB[(MongoDB)]
    B --> AI1[Gemini]
    B -.fallback.-> AI2[Groq]
    B --> R[Razorpay]
```

**The backend lives in a separate repo:** 👉 **[shreya09032006/AI-exam-notes-backend](https://github.com/shreya09032006/AI-exam-notes-backend)**

---

## ⚙️ Getting started

### Prerequisites
- **Node.js 20.16+** (22 LTS recommended) and **npm**
- The **backend running** (see its README), locally on `http://localhost:5000` or deployed
- A **Google Cloud OAuth Client ID** (for Sign-In and Classroom)

### 1. Clone and install
```bash
git clone https://github.com/shreya09032006/AI-exam-notes-frontend1.git
cd AI-exam-notes-frontend1
npm install
```
`npm install` downloads everything listed in `package.json` (React, React Router, Tailwind, Zustand, Axios, Lucide, Mermaid and the Vite toolchain).

### 2. Create your environment file
```bash
cp .env.example .env
```
Then fill in the values:

| Variable | Example | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:5000/api` | URL of the backend API |
| `VITE_GOOGLE_CLIENT_ID` | `1234-abc.apps.googleusercontent.com` | Google OAuth **Client ID** (safe to expose; never put the *secret* here) |

### 3. Run
```bash
npm run dev       # http://localhost:5173
npm run build     # production build
npm run preview   # preview the production build
```

### 4. Google Cloud setup (for Sign-In and Classroom)
1. In [Google Cloud Console](https://console.cloud.google.com), create or pick a project.
2. **APIs & Services → Library:** enable **Google Classroom API** and **Google Drive API**.
3. **Google Auth Platform → Clients:** create a *Web application* client.
4. Add **Authorized JavaScript origins:** `http://localhost:5173` (and your production domain).
5. **Audience:** while the app is in *Testing*, add every tester's email under **Test users**.
6. Scopes used: `classroom.courses.readonly`, `classroom.announcements.readonly`, `classroom.courseworkmaterials.readonly`, `classroom.coursework.me.readonly`, `drive.readonly`.

> ℹ️ Classroom/Drive access is read-only and the token stays in the browser session only.

### 5. Test payments
Payments run in **Razorpay test mode** (use `rzp_test_...` keys on the backend). Use Razorpay's published test cards from their docs; no real money is charged.

---

## 📁 Project structure

```
├── public/               static assets
├── src/
│   ├── components/       Sidebar, Header, shared UI
│   ├── pages/            Dashboard, Generate, Library, Quizzes, Flashcards,
│   │                     Past Papers, Classroom, Pricing, Account, NoteResults
│   ├── store/            Zustand stores
│   ├── App.jsx           routes
│   └── main.jsx
├── index.html
├── tailwind.config.js
├── vite.config.js
└── vercel.json           SPA rewrite for Vercel
```

---

## 🛣️ Roadmap
- [ ] Library tab for Classroom-generated notes
- [ ] Reading diagrams embedded inside text PDFs
- [ ] Google verification for public Classroom access

---

## 🔒 Privacy
Study Genie only reads Classroom/Drive files you explicitly select (or search by your topic), uses read-only permissions, and does not store your Google token on the server.

---

<div align="center">

**⚙️ Looking for the API? → [AI-exam-notes-backend](https://github.com/shreya09032006/AI-exam-notes-backend)**

Made with ☕ by [@shreya09032006](https://github.com/shreya09032006)

</div>
