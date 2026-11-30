
## Backend

This repo is only the frontend (React + Vite + Tailwind).
The backend (Node/Express/MongoDB) is a separate repo:
**https://github.com/shreya09032006/AI-exam-notes-backend**

### Run both locally
```bash
git clone https://github.com/shreya09032006/AI-exam-notes-backend.git
cd AI-exam-notes-backend && npm install && npm run dev   # terminal 1
cd ../AI-exam-notes-frontend1 && npm install && npm run dev   # terminal 2
```
Set `VITE_API_BASE_URL` (backend URL) and `VITE_GOOGLE_CLIENT_ID` in the frontend `.env`.
