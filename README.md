# AiMedScan — Setup Guide (PostgreSQL)

This project has 3 parts that run simultaneously:

```
AiMedScan-hc/
├── ai-model/   → Python Flask AI API     (port 5000)
├── backend/    → Node.js Express API     (port 5001)
└── frontend/   → React + Vite app        (port 5173)
```

---

## 1. Create PostgreSQL Database

Open pgAdmin or psql and run:
```sql
CREATE DATABASE aimedscan;
```

---

## 2. Backend Setup

```bash
cd backend
```

Create a `.env` file (copy from `.env.example`):
```
PORT=5001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=aimedscan
DB_USER=postgres
DB_PASSWORD=your_postgres_password
JWT_SECRET=your_secret_key_here
AI_MODEL_URL=http://localhost:5000
```

Install dependencies and start:
```bash
npm install
npm run dev
```

Tables are created automatically on first run.

---

## 3. AI Model Setup

```bash
cd ai-model
python -m venv venv

# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
python app.py
```

---

## 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Run All 3 Together (VS Code)

Open 3 terminals in VS Code (click + in terminal panel):
- Terminal 1: `cd ai-model && python app.py`
- Terminal 2: `cd backend && npm run dev`
- Terminal 3: `cd frontend && npm run dev`
