from datetime import date, datetime, timedelta

from fastapi import Depends, FastAPI, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlalchemy import case, func
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_roles
from app.api.diary import router as diary_router, create_default_allocation
from app.core.config import settings
from app.core.security import create_access_token, get_password_hash, verify_password
from app.db.session import Base, SessionLocal, engine, get_db
from app.models import academic as m

ROLES = ("FACULTY", "HOD", "DEAN", "ADMIN")
API = settings.API_V1_STR

app = FastAPI(title=settings.PROJECT_NAME, version="0.3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(diary_router)


# ------------------------------------------------------------------ helpers
def to_ddmm(d: date | None) -> str | None:
    """Database date -> 'dd/mm' string used by the frontend."""
    return d.strftime("%d/%m") if d else None


def from_ddmm(s: str | None, year: int | None = None) -> date | None:
    """'dd/mm' (or dd/mm/yyyy) string from the frontend -> real date."""
    if not s:
        return None
    parts = s.strip().split("/")
    day, month = int(parts[0]), int(parts[1])
    yr = int(parts[2]) if len(parts) > 2 else (year or date.today().year)
    return date(yr, month, day)


def user_out(u: m.User) -> dict:
    return {
        "id": u.id,
        "full_name": u.full_name,
        "email": u.email,
        "role": u.role,
        "department": u.department.name if u.department else None,
    }


def my_allocation_ids(db: Session, user: m.User) -> list[int]:
    q = db.query(m.FacultyCourseAllocation.id)
    if user.role == "FACULTY":
        q = q.filter(m.FacultyCourseAllocation.faculty_id == user.id)
    return [r[0] for r in q.all()]


# ------------------------------------------------------------------ schemas
class RegisterIn(BaseModel):
    full_name: str
    email: str
    password: str
    role: str = "FACULTY"
    employee_code: str | None = None


class LessonPlanUpdate(BaseModel):
    conducted_date: str | None = None   # "dd/mm"
    remarks: str | None = None


# ------------------------------------------------------------------ auth
@app.get("/")
def root():
    return {"message": f"{settings.PROJECT_NAME} API is running", "docs": "/docs"}


@app.post(f"{API}/auth/register", status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    email = data.email.strip().lower()
    role = data.role.strip().upper()
    if "@" not in email:
        raise HTTPException(400, "Enter a valid email")
    if len(data.password) < 6:
        raise HTTPException(400, "Password must be at least 6 characters")
    if role not in ROLES:
        raise HTTPException(400, f"Role must be one of {', '.join(ROLES)}")
    if role == "ADMIN":
        raise HTTPException(403, "Admin accounts cannot be self-registered")
    if db.query(m.User).filter(m.User.email == email).first():
        raise HTTPException(409, "This email is already registered")

    dept = db.query(m.Department).first()
    needs_approval = role in ("HOD", "DEAN")
    user = m.User(
        full_name=data.full_name.strip(),
        email=email,
        hashed_password=get_password_hash(data.password),
        role=role,
        employee_code=data.employee_code,
        department_id=dept.id if dept else None,
        is_active=not needs_approval,   # HOD / Dean stay inactive until an admin approves
    )
    db.add(user)
    db.add(m.AuditLog(action="REGISTER", entity="user"))
    db.commit()
    db.refresh(user)

    if role == "FACULTY":
        create_default_allocation(db, user)

    msg = ("Registration submitted. An admin must approve this account before you can sign in."
           if needs_approval else "Registration successful")
    return {"message": msg, "pending": needs_approval, "user": user_out(user)}


@app.post(f"{API}/auth/login")
def login(
    form: OAuth2PasswordRequestForm = Depends(),
    role: str = Form(...),
    db: Session = Depends(get_db),
):
    user = db.query(m.User).filter(m.User.email == form.username.strip().lower()).first()
    if not user or not verify_password(form.password, user.hashed_password):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")
    if not user.is_active:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Account is pending admin approval or disabled")
    if user.role != role.strip().upper():
        raise HTTPException(status.HTTP_403_FORBIDDEN, f"This account is not registered as {role}")

    db.add(m.AuditLog(user_id=user.id, action="LOGIN", entity="user", entity_id=user.id))
    db.commit()
    token = create_access_token(subject=user.email, role=user.role)
    return {"access_token": token, "token_type": "bearer", "user": user_out(user)}


@app.get(f"{API}/auth/me")
def me(user: m.User = Depends(get_current_user)):
    return user_out(user)


# ------------------------------------------------------------------ admin: approve HOD / Dean accounts
ADMIN = require_roles("ADMIN")


@app.get(f"{API}/admin/pending-users")
def pending_users(db: Session = Depends(get_db), admin: m.User = Depends(ADMIN)):
    rows = db.query(m.User).filter(m.User.is_active.is_(False), m.User.role.in_(("HOD", "DEAN"))).all()
    return [{**user_out(u), "employee_code": u.employee_code} for u in rows]


@app.put(f"{API}/admin/users/{{user_id}}/approve")
def approve_user(user_id: int, db: Session = Depends(get_db), admin: m.User = Depends(ADMIN)):
    u = db.get(m.User, user_id)
    if not u or u.is_active or u.role not in ("HOD", "DEAN"):
        raise HTTPException(404, "No pending HOD/Dean account with that id")
    u.is_active = True
    db.add(m.AuditLog(user_id=admin.id, action="APPROVE", entity="user", entity_id=u.id))
    db.commit()
    return {"ok": True}


@app.delete(f"{API}/admin/users/{{user_id}}/reject")
def reject_user(user_id: int, db: Session = Depends(get_db), admin: m.User = Depends(ADMIN)):
    u = db.get(m.User, user_id)
    if not u or u.is_active or u.role not in ("HOD", "DEAN"):
        raise HTTPException(404, "No pending HOD/Dean account with that id")
    db.add(m.AuditLog(user_id=admin.id, action="REJECT", entity="user", entity_id=u.id))
    db.delete(u)
    db.commit()
    return {"ok": True}


# ------------------------------------------------------------------ dashboard
@app.get(f"{API}/dashboard/stats")
def dashboard_stats(db: Session = Depends(get_db), user: m.User = Depends(get_current_user)):
    ids = my_allocation_ids(db, user)
    today = date.today()
    lp = db.query(m.LessonPlan).filter(m.LessonPlan.allocation_id.in_(ids))
    conducted = lp.filter(m.LessonPlan.conducted_date.isnot(None)).count()
    pending = lp.filter(m.LessonPlan.conducted_date.is_(None), m.LessonPlan.planned_date <= today).count()
    total = lp.count()
    return {
        "lectures_conducted": conducted,
        "pending_lesson_plans": pending,
        "total_planned_lectures": total,
        "courses_allocated": len(ids),
        "syllabus_completion_percent": round(conducted * 100 / total, 1) if total else 0,
    }


@app.get(f"{API}/dashboard/alerts")
def dashboard_alerts(db: Session = Depends(get_db), user: m.User = Depends(get_current_user)):
    ids = my_allocation_ids(db, user)
    today = date.today()
    alerts = []

    pending = (
        db.query(m.LessonPlan)
        .filter(m.LessonPlan.allocation_id.in_(ids), m.LessonPlan.conducted_date.is_(None),
                m.LessonPlan.planned_date <= today)
        .count()
    )
    if pending:
        alerts.append({"type": "lesson_plan", "severity": "warning",
                       "message": f"{pending} lesson plan entr{'y is' if pending == 1 else 'ies are'} pending"})

    for sid, name, present, total in _attendance_summary(db, ids):
        pct = present * 100 / total if total else 100
        if pct < settings.DEFAULTER_THRESHOLD_PERCENT:
            alerts.append({"type": "attendance", "severity": "danger",
                           "message": f"{name} has low attendance ({pct:.0f}%)"})
    return alerts


def _attendance_summary(db: Session, ids: list[int]):
    rows = (
        db.query(
            m.Student.id,
            m.Student.name,
            func.sum(case((m.AttendanceRecord.status == "P", 1), else_=0)),
            func.count(m.AttendanceRecord.id),
        )
        .join(m.AttendanceRecord, m.AttendanceRecord.student_id == m.Student.id)
        .filter(m.AttendanceRecord.allocation_id.in_(ids))
        .group_by(m.Student.id, m.Student.name)
        .all()
    )
    return [(r[0], r[1], int(r[2] or 0), int(r[3] or 0)) for r in rows]


# ------------------------------------------------------------------ timetable
DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]


@app.get(f"{API}/timetable")
def timetable(db: Session = Depends(get_db), user: m.User = Depends(get_current_user)):
    ids = my_allocation_ids(db, user)
    entries = (
        db.query(m.TimetableEntry)
        .filter(m.TimetableEntry.allocation_id.in_(ids))
        .order_by(m.TimetableEntry.day_of_week, m.TimetableEntry.start_time)
        .all()
    )
    return [
        {
            "id": e.id,
            "day": DAYS[e.day_of_week],
            "start_time": e.start_time,
            "end_time": e.end_time,
            "room": e.room,
            "course": e.allocation.course.name,
            "class": e.allocation.class_batch.name,
        }
        for e in entries
    ]


# ------------------------------------------------------------------ lesson plans
def lesson_out(l: m.LessonPlan) -> dict:
    return {
        "id": l.id,
        "course": l.allocation.course.name,
        "lecture_no": l.lecture_no,
        "unit": l.unit,
        "topic": l.topic,
        "teaching_method": l.teaching_method,
        "planned_date": to_ddmm(l.planned_date),
        "conducted_date": to_ddmm(l.conducted_date),
        "status": "Conducted" if l.conducted_date else "Pending",
        "remarks": l.remarks,
    }


@app.get(f"{API}/lesson-plans")
def list_lesson_plans(db: Session = Depends(get_db), user: m.User = Depends(get_current_user)):
    ids = my_allocation_ids(db, user)
    rows = (
        db.query(m.LessonPlan)
        .filter(m.LessonPlan.allocation_id.in_(ids))
        .order_by(m.LessonPlan.lecture_no)
        .all()
    )
    return [lesson_out(r) for r in rows]


@app.patch(f"{API}/lesson-plans/{{lesson_id}}")
def update_lesson_plan(
    lesson_id: int,
    data: LessonPlanUpdate,
    db: Session = Depends(get_db),
    user: m.User = Depends(require_roles("FACULTY", "HOD", "ADMIN")),
):
    lp = db.get(m.LessonPlan, lesson_id)
    if not lp or lp.allocation_id not in my_allocation_ids(db, user):
        raise HTTPException(404, "Lesson plan not found")
    try:
        year = lp.planned_date.year if lp.planned_date else None
        lp.conducted_date = from_ddmm(data.conducted_date, year)
    except (ValueError, IndexError):
        raise HTTPException(400, "Date must be in dd/mm format")
    if data.remarks is not None:
        lp.remarks = data.remarks
    db.add(m.AuditLog(user_id=user.id, action="UPDATE", entity="lesson_plan", entity_id=lp.id))
    db.commit()
    db.refresh(lp)
    return lesson_out(lp)


# ------------------------------------------------------------------ attendance
@app.get(f"{API}/attendance")
def attendance(db: Session = Depends(get_db), user: m.User = Depends(get_current_user)):
    ids = my_allocation_ids(db, user)
    result = []
    for sid, name, present, total in _attendance_summary(db, ids):
        pct = round(present * 100 / total, 1) if total else 0
        result.append({
            "student_id": sid, "name": name, "present": present, "total": total,
            "percent": pct, "defaulter": pct < settings.DEFAULTER_THRESHOLD_PERCENT,
        })
    return result


# ------------------------------------------------------------------ startup / demo data
def seed_demo_data(db: Session):
    if db.query(m.Department).first():
        return
    dept = m.Department(code="MCA", name="Department of Computer Applications")
    db.add(dept)
    db.flush()

    year = m.AcademicYear(label="2026-27", is_current=True)
    db.add(year)
    db.flush()
    term = m.Term(academic_year_id=year.id, name="Semester III",
                  start_date=date(2026, 7, 1), end_date=date(2026, 12, 15))
    course = m.Course(department_id=dept.id, code="MCA301", name="Advanced Java", credits=4)
    batch = m.ClassBatch(department_id=dept.id, name="SY MCA", division="A")
    db.add_all([term, course, batch])
    db.flush()

    students = [m.Student(class_batch_id=batch.id, roll_no=f"{i:02d}", name=n)
                for i, n in enumerate(["Aditya Patil", "Sneha More", "Rohan Jadhav",
                                        "Pooja Kale", "Omkar Shinde"], start=1)]
    db.add_all(students)
    db.flush()
    db.add_all([
        m.ProgramOutcome(department_id=dept.id, code="PO1", kind="PO", description="Computational knowledge"),
        m.ProgramOutcome(department_id=dept.id, code="PSO1", kind="PSO", description="Software development skills"),
    ])
    db.commit()


def seed_staff_accounts(db: Session):
    dept = db.query(m.Department).first()
    accounts = [
        ("Prof. S. B. Patil", "patil.sb@tkietwarana.ac.in", "FACULTY"),
        ("Dr. HOD MCA", "hod.mca@tkietwarana.ac.in", "HOD"),
        ("Dean Academics", "dean.academics@tkietwarana.ac.in", "DEAN"),
        ("System Admin", "admin@tkietwarana.ac.in", "ADMIN"),
    ]
    for name, email, role in accounts:
        if not db.query(m.User).filter(m.User.email == email).first():
            db.add(m.User(full_name=name, email=email, role=role,
                          hashed_password=get_password_hash("password123"),
                          department_id=dept.id if dept else None))
    db.commit()

    # allocation + lessons + timetable + attendance for the demo faculty
    faculty = db.query(m.User).filter(m.User.email == "patil.sb@tkietwarana.ac.in").first()
    if db.query(m.FacultyCourseAllocation).first() or not faculty:
        return
    course = db.query(m.Course).first()
    batch = db.query(m.ClassBatch).first()
    term = db.query(m.Term).first()
    alloc = m.FacultyCourseAllocation(faculty_id=faculty.id, course_id=course.id,
                                      class_batch_id=batch.id, term_id=term.id, hours_per_week=4)
    db.add(alloc)
    db.flush()

    topics = ["Introduction to Java EE", "Servlets basics", "Servlet lifecycle", "JSP basics",
              "JSP directives", "JDBC introduction", "JDBC CRUD", "Spring overview"]
    start = date.today() - timedelta(days=21)
    for i, t in enumerate(topics, start=1):
        planned = start + timedelta(days=(i - 1) * 3)
        conducted = planned if i <= 5 else None
        db.add(m.LessonPlan(allocation_id=alloc.id, lecture_no=i, unit=f"Unit {(i - 1) // 3 + 1}",
                            topic=t, teaching_method="Lecture", planned_date=planned,
                            conducted_date=conducted))

    for day, st, en in [(0, "09:00", "10:00"), (2, "10:00", "11:00"), (4, "11:00", "12:00")]:
        db.add(m.TimetableEntry(allocation_id=alloc.id, day_of_week=day, start_time=st,
                                end_time=en, room="CA-201"))

    pattern = {1: "PPPPPPPP", 2: "PPPPPPAP", 3: "PAPAAPAP", 4: "PPPPPPPP", 5: "PPAPPPPP"}
    stu = db.query(m.Student).order_by(m.Student.id).all()
    for idx, s in enumerate(stu, start=1):
        for k, ch in enumerate(pattern[idx]):
            db.add(m.AttendanceRecord(allocation_id=alloc.id, student_id=s.id,
                                      lecture_date=start + timedelta(days=k * 2), status=ch))
    db.commit()


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_demo_data(db)
        seed_staff_accounts(db)
        # Backfill: any faculty without an allocation gets exactly one.
        for u in db.query(m.User).filter(m.User.role == "FACULTY").all():
            create_default_allocation(db, u)
    finally:
        db.close()