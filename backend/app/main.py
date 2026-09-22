from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from typing import List, Optional
from app.core.config import settings
from app.core.security import create_access_token, verify_password, get_password_hash
from app.db.session import engine, Base, SessionLocal, get_db
from app.models.academic import User, LessonPlan

Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.PROJECT_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def seed_demo_data():
    db = SessionLocal()
    if not db.query(User).filter(User.email == "patil.sb@tkietwarana.ac.in").first():
        user = User(
            email="patil.sb@tkietwarana.ac.in",
            name="Prof. S. B. Patil",
            hashed_password=get_password_hash("password123"),
            role="FACULTY",
            department="MCA Dept.",
            designation="Associate Professor"
        )
        db.add(user)
        
        sample_lessons = [
            LessonPlan(lecture_no=1, topic="Need of networking", method="L", planned_date="05/02", conducted_date="05/02", status="Signed"),
            LessonPlan(lecture_no=2, topic="Components of data communication", method="L", planned_date="06/02", conducted_date="06/02", status="Signed"),
            LessonPlan(lecture_no=9, topic="OSI reference model", method="L", planned_date="12/02", conducted_date="12/02", status="Signed"),
            LessonPlan(lecture_no=34, topic="Network vulnerabilities", method="L", planned_date="20/04", conducted_date=None, status="Pending"),
            LessonPlan(lecture_no=40, topic="Ransomware, keyloggers, rootkits", method="L", planned_date="18/05", conducted_date="18/05", status="Signed"),
        ]
        db.add_all(sample_lessons)
        db.commit()
    db.close()

# ----------------- Auth -----------------
@app.post("/api/v1/auth/login")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    
    token = create_access_token(user.id)
    return {
        "access_token": token,
        "token_type": "bearer",
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "department": user.department
    }

# ----------------- Dashboard -----------------
@app.get("/api/v1/dashboard/stats")
def get_stats():
    return {
        "lectures_conducted": "40 / 40",
        "pending_lesson_plans": 1,
        "avg_attendance": "86%",
        "active_project_groups": 2
    }

@app.get("/api/v1/dashboard/alerts")
def get_alerts():
    return [
        {"id": 1, "type": "rust", "title": "Lecture 34 — conducted date not recorded", "action": "Fix"},
        {"id": 2, "type": "brass", "title": "3 students below 75% attendance in NT", "action": "Review"},
        {"id": 3, "type": "accent", "title": "Project meeting log due — 'Smart Delivery Alert'", "action": "Log now"},
    ]

# ----------------- Timetable -----------------
@app.get("/api/v1/timetable/today")
def get_today_timetable():
    return [
        {"hour": 1, "course": "Network Technology — Lecture", "room": "Lab 3", "status": "Conducted"},
        {"hour": 3, "course": "NT — Tutorial (A1)", "room": "C-104", "status": "Upcoming"},
        {"hour": 5, "course": "Java Programming — Lab", "room": "Lab 1", "status": "Upcoming"},
    ]

# ----------------- Lesson Plans -----------------
class UpdateConductedDate(BaseModel):
    conducted_date: str

@app.get("/api/v1/lesson-plans")
def get_lesson_plans(db = Depends(get_db)):
    return db.query(LessonPlan).order_by(LessonPlan.lecture_no).all()

@app.patch("/api/v1/lesson-plans/{lecture_id}")
def update_conducted(lecture_id: int, payload: UpdateConductedDate, db = Depends(get_db)):
    lecture = db.query(LessonPlan).filter(LessonPlan.id == lecture_id).first()
    if not lecture:
        raise HTTPException(status_code=404, detail="Lecture not found")
    lecture.conducted_date = payload.conducted_date
    lecture.status = "Signed"
    db.commit()
    return {"message": "Updated successfully"}

# ----------------- Attendance -----------------
@app.get("/api/v1/attendance")
def get_attendance():
    return [
        {"id": 1, "name": "Adake Paras Rahul", "grid": ["P", "P", "P", "P", "P", "—", "—", "—"], "pct": 78},
        {"id": 2, "name": "Ambekari Saniya Isak", "grid": ["P", "P", "P", "P", "A", "P", "P", "P"], "pct": 92},
        {"id": 3, "name": "Chile Akanksha Ananda", "grid": ["P", "P", "—", "—", "—", "A", "—", "P"], "pct": 61},
        {"id": 4, "name": "Divase Pratiksha Pandharinath", "grid": ["P", "P", "P", "P", "P", "A", "—", "P"], "pct": 73},
        {"id": 5, "name": "Gavade Ravindra Nilakanth", "grid": ["P", "P", "P", "P", "P", "P", "P", "P"], "pct": 100},
    ]