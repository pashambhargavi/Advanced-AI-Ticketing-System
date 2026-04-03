from sqlalchemy.orm import Session
from models import Employee

CATEGORY_DEPT_MAP = {
    "DB": "Engineering",
    "Server": "DevOps",
    "Bug": "Engineering",
    "Feature": "Product",
    "Billing": "Finance",
    "HR": "HR",
    "Access": "IT",
    "Other": "IT",
}


def get_best_assignee(db: Session, department: str, category: str):
    candidates = db.query(Employee).filter(
        Employee.department == department,
        Employee.is_active == True,
        Employee.availability != "On Leave"
    ).all()

    if not candidates:
        return None

    def score(emp: Employee) -> float:
        skill_tags = [s.strip().lower() for s in emp.skill_tags.split(",")]
        skill_match = 2.0 if category.lower() in skill_tags else 0.0
        load_penalty = emp.current_load * 0.3
        busy_penalty = 0.5 if emp.availability == "Busy" else 0.0
        return skill_match - load_penalty - busy_penalty

    return max(candidates, key=score)
