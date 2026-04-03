# AI Ticketing System

A smart internal support ticketing platform powered by Claude AI. Tickets are automatically analyzed, categorized, and either auto-resolved or intelligently routed to the right team member.

## Tech Stack

| Layer     | Technology                                |
|-----------|-------------------------------------------|
| Frontend  | React 18, Vite, TailwindCSS, Recharts     |
| Backend   | FastAPI (Python), SQLite, SQLAlchemy      |
| AI        | Claude claude-sonnet-4 (Anthropic)           |
| Deployment| Vercel (frontend) + Render (backend)      |

## Features

### Module 1 – AI Ticket Analysis
- Every ticket is analyzed by Claude before any routing
- Returns: category, severity, sentiment, summary, confidence score, ETA

### Module 2 – Auto-Resolution Engine
- Simple FAQs, password resets, leave queries resolved instantly
- Professional, specific AI-generated responses
- Yes/No feedback loop to track success rate

### Module 3 – Intelligent Department Routing
- Routes to correct department based on AI analysis
- Priority bumps for DB, Server, Access, and Legal tickets
- Routing table: Engineering / DevOps / Finance / HR / IT / Product / Marketing / Legal

### Module 4 – Employee Directory & Assignee Suggestion
- Full CRUD employee directory with skill tags
- Assignee scoring: skill match + load penalty + availability penalty
- Admin can add, edit availability, and deactivate employees

### Module 5 – Ticket Lifecycle Management
- Statuses: New → Assigned → In Progress → Pending Info → Resolved → Closed
- Internal notes, status updates, reassignment
- Full timeline of every action
- Auto-escalation of Critical/High tickets after 2 hours (APScheduler)
- Search, filter by status / department / severity

### Module 6 – Analytics Dashboard
- Stat cards: total, open, resolved, auto-resolved, escalated
- AI success rate (% of auto-resolved tickets marked helpful)
- Bar chart: department load
- Pie chart: top 5 ticket categories this week
- Bar chart: average resolution time by department

## Setup – Run Locally

### Prerequisites
- Python 3.10+
- Node.js 18+
- Anthropic API key (get one at https://console.anthropic.com)

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
python seed_data.py            # Seeds 12 employees
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env           # VITE_API_URL=http://localhost:8000
npm run dev
```

Open http://localhost:5173

## Deployment

### Backend → Render
1. Push code to GitHub
2. Create new **Web Service** on render.com
3. Root directory: `backend`
4. Build command: `pip install -r requirements.txt && python seed_data.py`
5. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables:
   - `ANTHROPIC_API_KEY` = your key
   - `ALLOWED_ORIGINS` = https://your-app.vercel.app
   - `BASE_URL` = https://your-render-url.onrender.com

### Frontend → Vercel
1. Import GitHub repo on vercel.com
2. Framework: **Vite**
3. Root directory: `frontend`
4. Add environment variable:
   - `VITE_API_URL` = https://your-render-url.onrender.com
5. Deploy

## Known Limitations

- SQLite is used for simplicity; production should use PostgreSQL
- No authentication/authorization layer (all users can see all tickets)
- Escalation scheduler runs in-process (would use Celery + Redis in production)
- Email notifications are simulated via timeline events, not real emails
- Auto-resolution confidence depends entirely on AI; no human review gate

## Screenshots

> Add screenshots here after deployment

## API Docs

FastAPI auto-generates docs at: `http://localhost:8000/docs`
