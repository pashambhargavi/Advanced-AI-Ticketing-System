from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from database import get_db
from models import Employee

router = APIRouter(prefix="/employees", tags=["employees"])


class EmployeeCreate(BaseModel):
    name: str
    email: str
    department: str
    role: str
    skill_tags: str = ""
    availability: str = "Available"


class EmployeeUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    skill_tags: Optional[str] = None
    availability: Optional[str] = None
    is_active: Optional[bool] = None


def emp_to_dict(e: Employee) -> dict:
    return {
        "id": e.id,
        "name": e.name,
        "email": e.email,
        "department": e.department,
        "role": e.role,
        "skill_tags": e.skill_tags,
        "avg_resolution_hours": e.avg_resolution_hours,
        "current_load": e.current_load,
        "availability": e.availability,
        "is_active": e.is_active,
    }


@router.get("/")
def list_employees(department: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Employee).filter(Employee.is_active == True)
    if department:
        q = q.filter(Employee.department == department)
    return [emp_to_dict(e) for e in q.all()]


@router.post("/")
def create_employee(emp: EmployeeCreate, db: Session = Depends(get_db)):
    db_emp = Employee(**emp.dict())
    db.add(db_emp)
    db.commit()
    db.refresh(db_emp)
    return emp_to_dict(db_emp)


@router.patch("/{emp_id}")
def update_employee(emp_id: int, update: EmployeeUpdate, db: Session = Depends(get_db)):
    emp = db.query(Employee).filter(Employee.id == emp_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Not found")
    for k, v in update.dict(exclude_none=True).items():
        setattr(emp, k, v)
    db.commit()
    db.refresh(emp)
    return emp_to_dict(emp)


@router.delete("/{emp_id}")
def deactivate_employee(emp_id: int, db: Session = Depends(get_db)):
    emp = db.query(Employee).filter(Employee.id == emp_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Not found")
    emp.is_active = False
    db.commit()
    return {"success": True}
