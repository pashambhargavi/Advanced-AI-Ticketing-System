from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timedelta

from database import get_db
from models import Ticket, TicketEvent, Employee
from services.ai_service import analyze_ticket
from services.routing_service import get_best_assignee, CATEGORY_DEPT_MAP

router = APIRouter(prefix="/tickets", tags=["tickets"])


class TicketCreate(BaseModel):
    title: str
    description: str
    submitted_by: str
    submitted_by_email: str


class TicketUpdate(BaseModel):
    status: Optional[str] = None
    note: Optional[str] = None
    assignee_id: Optional[int] = None


class FeedbackUpdate(BaseModel):
    helpful: bool


def ticket_to_dict(t: Ticket) -> dict:
    return {
        "id": t.id,
        "title": t.title,
        "description": t.description,
        "submitted_by": t.submitted_by,
        "submitted_by_email": t.submitted_by_email,
        "status": t.status,
        "severity": t.severity,
        "category": t.category,
        "department": t.department,
        "ai_summary": t.ai_summary,
        "sentiment": t.sentiment,
        "confidence_score": t.confidence_score,
        "resolution_path": t.resolution_path,
        "auto_response": t.auto_response,
        "auto_response_helpful": t.auto_response_helpful,
        "estimated_resolution_hours": t.estimated_resolution_hours,
        "escalated": t.escalated,
        "created_at": t.created_at.isoformat() if t.created_at else None,
        "updated_at": t.updated_at.isoformat() if t.updated_at else None,
        "resolved_at": t.resolved_at.isoformat() if t.resolved_at else None,
        "assignee": {
            "id": t.assignee.id,
            "name": t.assignee.name,
            "email": t.assignee.email,
            "department": t.assignee.department,
            "role": t.assignee.role,
        } if t.assignee else None,
        "timeline": [
            {
                "id": e.id,
                "event_type": e.event_type,
                "description": e.description,
                "created_by": e.created_by,
                "created_at": e.created_at.isoformat() if e.created_at else None,
            }
            for e in t.timeline
        ],
    }


@router.post("/")
def create_ticket(ticket: TicketCreate, db: Session = Depends(get_db)):
    try:
        ai = analyze_ticket(ticket.title, ticket.description)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")

    department = ai.get("department") or CATEGORY_DEPT_MAP.get(ai.get("category", "Other"), "IT")
    severity = ai.get("severity", "Medium")
    category = ai.get("category", "Other")

    if category in ["DB", "Server"]:
        severity = "Critical"
    elif category == "Access" and severity == "Low":
        severity = "High"
    elif category == "Legal" and severity == "Low":
        severity = "High"

    db_ticket = Ticket(
        title=ticket.title,
        description=ticket.description,
        submitted_by=ticket.submitted_by,
        submitted_by_email=ticket.submitted_by_email,
        category=category,
        ai_summary=ai.get("summary"),
        severity=severity,
        sentiment=ai.get("sentiment", "Neutral"),
        confidence_score=ai.get("confidence_score", 80),
        resolution_path=ai.get("resolution_path", "assign"),
        department=department,
        estimated_resolution_hours=ai.get("estimated_resolution_hours", 24),
    )

    if ai.get("resolution_path") == "auto":
        db_ticket.status = "Resolved"
        db_ticket.auto_response = ai.get("auto_response")
        db_ticket.resolved_at = datetime.utcnow()
        event_desc = "Ticket auto-resolved by AI system."
    else:
        assignee = get_best_assignee(db, department, category)
        if assignee:
            db_ticket.status = "Assigned"
            db_ticket.assignee_id = assignee.id
            assignee.current_load += 1
            event_desc = f"Ticket assigned to {assignee.name} ({department} dept)"
        else:
            db_ticket.status = "New"
            event_desc = f"Routed to {department} — no available assignee found."

    db.add(db_ticket)
    db.flush()

    db.add(TicketEvent(
        ticket_id=db_ticket.id,
        event_type="created",
        description=event_desc,
        created_by="AI System"
    ))
    db.commit()
    db.refresh(db_ticket)
    return ticket_to_dict(db_ticket)


@router.get("/")
def list_tickets(
    status: Optional[str] = None,
    department: Optional[str] = None,
    severity: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    q = db.query(Ticket)
    if status:
        q = q.filter(Ticket.status == status)
    if department:
        q = q.filter(Ticket.department == department)
    if severity:
        q = q.filter(Ticket.severity == severity)
    if search:
        q = q.filter(
            Ticket.title.contains(search) | Ticket.description.contains(search)
        )
    tickets = q.order_by(Ticket.created_at.desc()).all()
    return [ticket_to_dict(t) for t in tickets]


@router.get("/{ticket_id}")
def get_ticket(ticket_id: int, db: Session = Depends(get_db)):
    t = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket_to_dict(t)


@router.patch("/{ticket_id}")
def update_ticket(ticket_id: int, update: TicketUpdate, db: Session = Depends(get_db)):
    t = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if update.status:
        old = t.status
        t.status = update.status
        t.updated_at = datetime.utcnow()
        if update.status in ["Resolved", "Closed"]:
            t.resolved_at = datetime.utcnow()
            if t.assignee:
                t.assignee.current_load = max(0, t.assignee.current_load - 1)
        db.add(TicketEvent(
            ticket_id=t.id, event_type="status_change",
            description=f"Status changed: {old} → {update.status}",
            created_by="Agent"
        ))

    if update.note:
        db.add(TicketEvent(
            ticket_id=t.id, event_type="note",
            description=update.note, created_by="Agent"
        ))

    if update.assignee_id:
        new_emp = db.query(Employee).filter(Employee.id == update.assignee_id).first()
        if new_emp:
            if t.assignee:
                t.assignee.current_load = max(0, t.assignee.current_load - 1)
            t.assignee_id = update.assignee_id
            new_emp.current_load += 1
            db.add(TicketEvent(
                ticket_id=t.id, event_type="assignment",
                description=f"Reassigned to {new_emp.name}",
                created_by="Agent"
            ))

    db.commit()
    db.refresh(t)
    return ticket_to_dict(t)


@router.post("/{ticket_id}/feedback")
def submit_feedback(ticket_id: int, feedback: FeedbackUpdate, db: Session = Depends(get_db)):
    t = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Not found")
    t.auto_response_helpful = feedback.helpful
    db.commit()
    return {"success": True}


@router.post("/escalate-overdue")
def escalate_overdue(db: Session = Depends(get_db)):
    cutoff = datetime.utcnow() - timedelta(hours=2)
    overdue = db.query(Ticket).filter(
        Ticket.status.in_(["New", "Assigned"]),
        Ticket.severity.in_(["Critical", "High"]),
        Ticket.created_at < cutoff,
        Ticket.escalated == False
    ).all()

    count = 0
    for t in overdue:
        t.escalated = True
        new_agent = get_best_assignee(db, t.department, t.category)
        if new_agent and new_agent.id != t.assignee_id:
            if t.assignee:
                t.assignee.current_load = max(0, t.assignee.current_load - 1)
            t.assignee_id = new_agent.id
            new_agent.current_load += 1
        db.add(TicketEvent(
            ticket_id=t.id, event_type="escalation",
            description="Ticket auto-escalated: High/Critical ticket unresolved after 2 hours.",
            created_by="System"
        ))
        count += 1

    db.commit()
    return {"escalated": count}
