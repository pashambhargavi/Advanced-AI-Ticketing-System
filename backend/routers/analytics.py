from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from database import get_db
from models import Ticket

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary")
def get_summary(db: Session = Depends(get_db)):
    total = db.query(Ticket).count()
    open_t = db.query(Ticket).filter(
        Ticket.status.in_(["New", "Assigned", "In Progress", "Pending Info"])
    ).count()
    resolved = db.query(Ticket).filter(
        Ticket.status.in_(["Resolved", "Closed"])
    ).count()
    auto_resolved = db.query(Ticket).filter(
        Ticket.resolution_path == "auto"
    ).count()
    escalated = db.query(Ticket).filter(
        Ticket.escalated == True
    ).count()
    helpful = db.query(Ticket).filter(
        Ticket.resolution_path == "auto",
        Ticket.auto_response_helpful == True
    ).count()
    auto_success_rate = round((helpful / auto_resolved * 100), 1) if auto_resolved > 0 else 0

    return {
        "total": total,
        "open": open_t,
        "resolved": resolved,
        "auto_resolved": auto_resolved,
        "escalated": escalated,
        "auto_success_rate": auto_success_rate,
    }


@router.get("/department-load")
def dept_load(db: Session = Depends(get_db)):
    rows = db.query(Ticket.department, func.count(Ticket.id)).filter(
        Ticket.status.in_(["New", "Assigned", "In Progress"])
    ).group_by(Ticket.department).all()
    return [{"department": r[0], "count": r[1]} for r in rows if r[0]]


@router.get("/avg-resolution")
def avg_resolution(db: Session = Depends(get_db)):
    rows = db.query(
        Ticket.department,
        func.avg(
            (func.julianday(Ticket.resolved_at) - func.julianday(Ticket.created_at)) * 24
        )
    ).filter(Ticket.resolved_at != None).group_by(Ticket.department).all()
    return [{"department": r[0], "avg_hours": round(r[1], 1) if r[1] else 0} for r in rows if r[0]]


@router.get("/top-categories")
def top_categories(db: Session = Depends(get_db)):
    week_ago = datetime.utcnow() - timedelta(days=7)
    rows = db.query(Ticket.category, func.count(Ticket.id)).filter(
        Ticket.created_at >= week_ago
    ).group_by(Ticket.category).order_by(func.count(Ticket.id).desc()).limit(5).all()
    return [{"category": r[0], "count": r[1]} for r in rows]
