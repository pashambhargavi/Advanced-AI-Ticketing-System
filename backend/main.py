from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.background import BackgroundScheduler
from database import engine
from models import Base
from routers import tickets, employees, analytics
import httpx
import os

Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Ticketing System", version="1.0.0")

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "*").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tickets.router)
app.include_router(employees.router)
app.include_router(analytics.router)


def run_escalation():
    try:
        base = os.getenv("BASE_URL", "http://localhost:8000")
        httpx.post(f"{base}/tickets/escalate-overdue", timeout=10)
    except Exception:
        pass


scheduler = BackgroundScheduler()
scheduler.add_job(run_escalation, "interval", minutes=30)
scheduler.start()


@app.get("/")
def root():
    return {"status": "AI Ticketing System is running", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "ok"}
