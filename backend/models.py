from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class Employee(Base):
    __tablename__ = "employees"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    department = Column(String, nullable=False)
    role = Column(String, nullable=False)
    skill_tags = Column(String, default="")
    avg_resolution_hours = Column(Float, default=24.0)
    current_load = Column(Integer, default=0)
    availability = Column(String, default="Available")
    is_active = Column(Boolean, default=True)
    tickets = relationship("Ticket", back_populates="assignee")


class Ticket(Base):
    __tablename__ = "tickets"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    submitted_by = Column(String, nullable=False)
    submitted_by_email = Column(String, nullable=False)
    status = Column(String, default="New")
    severity = Column(String, nullable=True)
    category = Column(String, nullable=True)
    department = Column(String, nullable=True)
    ai_summary = Column(Text, nullable=True)
    sentiment = Column(String, nullable=True)
    confidence_score = Column(Float, nullable=True)
    resolution_path = Column(String, nullable=True)
    auto_response = Column(Text, nullable=True)
    auto_response_helpful = Column(Boolean, nullable=True)
    estimated_resolution_hours = Column(Float, nullable=True)
    assignee_id = Column(Integer, ForeignKey("employees.id"), nullable=True)
    assignee = relationship("Employee", back_populates="tickets")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)
    escalated = Column(Boolean, default=False)
    timeline = relationship("TicketEvent", back_populates="ticket", order_by="TicketEvent.created_at")


class TicketEvent(Base):
    __tablename__ = "ticket_events"
    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(Integer, ForeignKey("tickets.id"))
    event_type = Column(String)
    description = Column(Text)
    created_by = Column(String, default="System")
    created_at = Column(DateTime, default=datetime.utcnow)
    ticket = relationship("Ticket", back_populates="timeline")
