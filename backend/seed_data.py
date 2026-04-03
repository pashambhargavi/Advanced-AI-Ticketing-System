"""
Run once to seed employee data:
  cd backend && python seed_data.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from database import SessionLocal, engine
from models import Base, Employee

Base.metadata.create_all(bind=engine)
db = SessionLocal()

# Check if already seeded
if db.query(Employee).count() > 0:
    print("Already seeded. Skipping.")
    db.close()
    sys.exit(0)

employees = [
    Employee(name="Arjun Sharma",   email="arjun@company.com",  department="Engineering", role="Senior Backend Engineer", skill_tags="Python,Database,DB,Bug,API,Backend",        availability="Available", current_load=2),
    Employee(name="Priya Nair",     email="priya@company.com",  department="Engineering", role="Full Stack Engineer",     skill_tags="Bug,Feature,Backend,Python,React",          availability="Available", current_load=1),
    Employee(name="Rahul Gupta",    email="rahul@company.com",  department="DevOps",      role="DevOps Engineer",         skill_tags="Server,Docker,Linux,Networking,Cloud",       availability="Available", current_load=0),
    Employee(name="Sneha Patel",    email="sneha@company.com",  department="IT",          role="IT Support Specialist",   skill_tags="Access,VPN,Hardware,Active Directory,Network",availability="Available", current_load=3),
    Employee(name="Vikram Rao",     email="vikram@company.com", department="Finance",     role="Finance Manager",         skill_tags="Payroll,Billing,Reimbursement,Accounting",   availability="Available", current_load=1),
    Employee(name="Anjali Mehta",   email="anjali@company.com", department="HR",          role="HR Manager",              skill_tags="Leave,Policy,Onboarding,Benefits,HR",        availability="Available", current_load=2),
    Employee(name="Kiran Kumar",    email="kiran@company.com",  department="Product",     role="Product Manager",         skill_tags="Feature,UX,Roadmap,Backlog,Product",         availability="Busy",      current_load=4),
    Employee(name="Deepa Reddy",    email="deepa@company.com",  department="Legal",       role="Legal Counsel",           skill_tags="Compliance,Contract,GDPR,Legal",             availability="Available", current_load=0),
    Employee(name="Suresh Babu",    email="suresh@company.com", department="Engineering", role="Database Administrator",  skill_tags="DB,Database,SQL,Performance,Backend",        availability="Available", current_load=1),
    Employee(name="Meena Iyer",     email="meena@company.com",  department="IT",          role="Network Engineer",        skill_tags="Networking,Server,VPN,Access,Firewall",      availability="Available", current_load=2),
    Employee(name="Ravi Shankar",   email="ravi@company.com",   department="DevOps",      role="Cloud Engineer",          skill_tags="Server,Cloud,Docker,Kubernetes,Linux",       availability="Available", current_load=1),
    Employee(name="Lakshmi Devi",   email="lakshmi@company.com",department="Finance",     role="Accounts Executive",      skill_tags="Billing,Payroll,Reimbursement,Tax",          availability="On Leave",  current_load=0),
]

for e in employees:
    db.add(e)
db.commit()
print(f"Seeded {len(employees)} employees successfully.")
db.close()
