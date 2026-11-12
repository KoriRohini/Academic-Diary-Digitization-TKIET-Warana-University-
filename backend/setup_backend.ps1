# Run this from D:\academic-diary\backend :   powershell -ExecutionPolicy Bypass -File .\setup_backend.ps1
$ErrorActionPreference = 'Stop'
$root = (Get-Location).Path
$utf8 = New-Object System.Text.UTF8Encoding($false)
foreach ($d in 'app','app\core','app\db','app\models','app\api') { New-Item -ItemType Directory -Force -Path (Join-Path $root $d) | Out-Null }
foreach ($i in 'app\__init__.py','app\core\__init__.py','app\db\__init__.py','app\models\__init__.py','app\api\__init__.py') { $p = Join-Path $root $i; if (-not (Test-Path $p)) { New-Item -ItemType File -Path $p | Out-Null } }
function Save($rel, $text) { $p = Join-Path $root $rel; [System.IO.File]::WriteAllText($p, $text, $utf8); Write-Host "written: $rel" }

Save 'app\core\config.py' @'
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Academic Diary Digitization System"
    API_V1_STR: str = "/api/v1"

    DATABASE_URL: str = "sqlite:///./academic_diary.db"

    SECRET_KEY: str = "change-this-secret-key-before-real-use"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480

    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    DEFAULTER_THRESHOLD_PERCENT: float = 75.0

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
    )


settings = Settings()
'@

Save 'app\db\session.py' @'
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from app.core.config import settings

connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(settings.DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
'@

Save 'app\core\security.py' @'
from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(subject: str, role: str, expires_minutes: int | None = None) -> str:
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=expires_minutes or settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    payload = {"sub": subject, "role": role, "exp": expire}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_access_token(token: str) -> dict | None:
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError:
        return None
'@

Save 'app\models\academic.py' @'
from datetime import date, datetime

from sqlalchemy import (
    Boolean, Date, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint,
)
from sqlalchemy import Column
from sqlalchemy.orm import relationship

from app.db.session import Base


# ---------------------------------------------------------------- Users / setup
class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True)
    code = Column(String(20), unique=True, nullable=False)
    name = Column(String(150), nullable=False)


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="FACULTY")  # FACULTY/HOD/DEAN/ADMIN
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    employee_code = Column(String(40), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    department = relationship("Department")


class ProgramOutcome(Base):
    __tablename__ = "program_outcomes"
    id = Column(Integer, primary_key=True)
    department_id = Column(Integer, ForeignKey("departments.id"))
    code = Column(String(10), nullable=False)          # PO1, PSO1
    kind = Column(String(5), default="PO")             # PO / PSO
    description = Column(Text)


class AcademicYear(Base):
    __tablename__ = "academic_years"
    id = Column(Integer, primary_key=True)
    label = Column(String(20), nullable=False)         # 2026-27
    is_current = Column(Boolean, default=False)


class Term(Base):
    __tablename__ = "terms"
    id = Column(Integer, primary_key=True)
    academic_year_id = Column(Integer, ForeignKey("academic_years.id"))
    name = Column(String(40), nullable=False)          # Semester III
    start_date = Column(Date)
    end_date = Column(Date)


class Course(Base):
    __tablename__ = "courses"
    id = Column(Integer, primary_key=True)
    department_id = Column(Integer, ForeignKey("departments.id"))
    code = Column(String(20), nullable=False)
    name = Column(String(150), nullable=False)
    credits = Column(Integer, default=3)
    course_type = Column(String(20), default="THEORY")  # THEORY / LAB


class ClassBatch(Base):
    __tablename__ = "class_batches"
    id = Column(Integer, primary_key=True)
    department_id = Column(Integer, ForeignKey("departments.id"))
    name = Column(String(40), nullable=False)           # SY MCA
    division = Column(String(10), default="A")


class Student(Base):
    __tablename__ = "students"
    id = Column(Integer, primary_key=True)
    class_batch_id = Column(Integer, ForeignKey("class_batches.id"))
    roll_no = Column(String(20), nullable=False)
    name = Column(String(120), nullable=False)


class FacultyCourseAllocation(Base):
    __tablename__ = "faculty_course_allocations"
    id = Column(Integer, primary_key=True)
    faculty_id = Column(Integer, ForeignKey("users.id"))
    course_id = Column(Integer, ForeignKey("courses.id"))
    class_batch_id = Column(Integer, ForeignKey("class_batches.id"))
    term_id = Column(Integer, ForeignKey("terms.id"))
    hours_per_week = Column(Integer, default=4)

    faculty = relationship("User")
    course = relationship("Course")
    class_batch = relationship("ClassBatch")


# ---------------------------------------------------------------- Timetable / planner
class TimetableEntry(Base):
    __tablename__ = "timetable_entries"
    id = Column(Integer, primary_key=True)
    allocation_id = Column(Integer, ForeignKey("faculty_course_allocations.id"))
    day_of_week = Column(Integer, nullable=False)       # 0=Mon .. 5=Sat
    start_time = Column(String(5), nullable=False)      # 09:00
    end_time = Column(String(5), nullable=False)
    room = Column(String(30))

    allocation = relationship("FacultyCourseAllocation")


class SemesterPlannerNote(Base):
    __tablename__ = "semester_planner_notes"
    id = Column(Integer, primary_key=True)
    term_id = Column(Integer, ForeignKey("terms.id"))
    faculty_id = Column(Integer, ForeignKey("users.id"))
    month = Column(String(20))
    note = Column(Text)


class AcademicCalendarEvent(Base):
    __tablename__ = "academic_calendar_events"
    id = Column(Integer, primary_key=True)
    term_id = Column(Integer, ForeignKey("terms.id"))
    title = Column(String(150), nullable=False)
    event_date = Column(Date, nullable=False)
    kind = Column(String(30), default="EVENT")


# ---------------------------------------------------------------- Lesson plan / outcomes
class LessonPlan(Base):
    __tablename__ = "lesson_plans"
    id = Column(Integer, primary_key=True)
    allocation_id = Column(Integer, ForeignKey("faculty_course_allocations.id"))
    lecture_no = Column(Integer, nullable=False)
    unit = Column(String(40))
    topic = Column(String(255), nullable=False)
    teaching_method = Column(String(80))
    planned_date = Column(Date)
    conducted_date = Column(Date, nullable=True)
    remarks = Column(Text)

    allocation = relationship("FacultyCourseAllocation")


class ContentBeyondSyllabus(Base):
    __tablename__ = "content_beyond_syllabus"
    id = Column(Integer, primary_key=True)
    allocation_id = Column(Integer, ForeignKey("faculty_course_allocations.id"))
    topic = Column(String(255), nullable=False)
    delivered_date = Column(Date)
    remarks = Column(Text)


class CourseOutcome(Base):
    __tablename__ = "course_outcomes"
    id = Column(Integer, primary_key=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    code = Column(String(10), nullable=False)           # CO1
    description = Column(Text)


class COPOMapping(Base):
    __tablename__ = "co_po_mappings"
    __table_args__ = (UniqueConstraint("course_outcome_id", "program_outcome_id"),)
    id = Column(Integer, primary_key=True)
    course_outcome_id = Column(Integer, ForeignKey("course_outcomes.id"))
    program_outcome_id = Column(Integer, ForeignKey("program_outcomes.id"))
    level = Column(Integer, default=1)                  # 1 low, 2 medium, 3 high


class ResultAnalysis(Base):
    __tablename__ = "result_analysis"
    id = Column(Integer, primary_key=True)
    allocation_id = Column(Integer, ForeignKey("faculty_course_allocations.id"))
    exam_type = Column(String(30))                      # CIA1, CIA2, ESE
    appeared = Column(Integer, default=0)
    passed = Column(Integer, default=0)
    pass_percent = Column(Float, default=0.0)
    remarks = Column(Text)


# ---------------------------------------------------------------- Attendance
class AttendanceRecord(Base):
    __tablename__ = "attendance_records"
    __table_args__ = (UniqueConstraint("allocation_id", "student_id", "lecture_date"),)
    id = Column(Integer, primary_key=True)
    allocation_id = Column(Integer, ForeignKey("faculty_course_allocations.id"))
    student_id = Column(Integer, ForeignKey("students.id"))
    lecture_date = Column(Date, nullable=False)
    status = Column(String(1), nullable=False, default="P")  # P / A


class AttendanceRemark(Base):
    __tablename__ = "attendance_remarks"
    id = Column(Integer, primary_key=True)
    allocation_id = Column(Integer, ForeignKey("faculty_course_allocations.id"))
    student_id = Column(Integer, ForeignKey("students.id"))
    remark = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


# ---------------------------------------------------------------- Lab
class LabPlan(Base):
    __tablename__ = "lab_plans"
    id = Column(Integer, primary_key=True)
    allocation_id = Column(Integer, ForeignKey("faculty_course_allocations.id"))
    experiment_no = Column(Integer, nullable=False)
    title = Column(String(255), nullable=False)
    planned_date = Column(Date)
    conducted_date = Column(Date, nullable=True)


class LabEvaluation(Base):
    __tablename__ = "lab_evaluations"
    id = Column(Integer, primary_key=True)
    lab_plan_id = Column(Integer, ForeignKey("lab_plans.id"))
    student_id = Column(Integer, ForeignKey("students.id"))
    marks = Column(Float, default=0)
    max_marks = Column(Float, default=10)


# ---------------------------------------------------------------- Projects / activities
class Project(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True)
    class_batch_id = Column(Integer, ForeignKey("class_batches.id"))
    guide_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String(255), nullable=False)
    status = Column(String(30), default="IN_PROGRESS")


class ProjectStudent(Base):
    __tablename__ = "project_students"
    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    student_id = Column(Integer, ForeignKey("students.id"))


class ProjectMeeting(Base):
    __tablename__ = "project_meetings"
    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    meeting_date = Column(Date)
    discussion = Column(Text)
    next_action = Column(Text)


class SeminarAttended(Base):
    __tablename__ = "seminars_attended"
    id = Column(Integer, primary_key=True)
    faculty_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String(255), nullable=False)
    organizer = Column(String(150))
    seminar_date = Column(Date)


class ResearchPaper(Base):
    __tablename__ = "research_papers"
    id = Column(Integer, primary_key=True)
    faculty_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String(255), nullable=False)
    journal = Column(String(150))
    year = Column(Integer)
    status = Column(String(30), default="PUBLISHED")


class AdditionalActivity(Base):
    __tablename__ = "additional_activities"
    id = Column(Integer, primary_key=True)
    faculty_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String(255), nullable=False)
    activity_date = Column(Date)
    description = Column(Text)


class AcademicAchievement(Base):
    __tablename__ = "academic_achievements"
    id = Column(Integer, primary_key=True)
    faculty_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String(255), nullable=False)
    achievement_date = Column(Date)
    description = Column(Text)


# ---------------------------------------------------------------- Audit
class AuditComment(Base):
    __tablename__ = "audit_comments"
    id = Column(Integer, primary_key=True)
    author_id = Column(Integer, ForeignKey("users.id"))
    target_user_id = Column(Integer, ForeignKey("users.id"))
    section = Column(String(60))
    comment = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(60), nullable=False)
    entity = Column(String(60))
    entity_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
'@

Save 'app\api\deps.py' @'
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.academic import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")
    user = db.query(User).filter(User.email == payload["sub"]).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or inactive")
    return user


def require_roles(*roles: str):
    def checker(user: User = Depends(get_current_user)) -> User:
        if user.role not in roles:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not have permission")
        return user

    return checker
'@

Save 'app\main.py' @'
from datetime import date, datetime, timedelta

from fastapi import Depends, FastAPI, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlalchemy import case, func
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_roles
from app.core.config import settings
from app.core.security import create_access_token, get_password_hash, verify_password
from app.db.session import Base, SessionLocal, engine, get_db
from app.models import academic as m

ROLES = ("FACULTY", "HOD", "DEAN", "ADMIN")
API = settings.API_V1_STR

app = FastAPI(title=settings.PROJECT_NAME, version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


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
    user = m.User(
        full_name=data.full_name.strip(),
        email=email,
        hashed_password=get_password_hash(data.password),
        role=role,
        employee_code=data.employee_code,
        department_id=dept.id if dept else None,
    )
    db.add(user)
    db.add(m.AuditLog(action="REGISTER", entity="user"))
    db.commit()
    db.refresh(user)
    return {"message": "Registration successful", "user": user_out(user)}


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
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Account is disabled")
    if user.role != role.strip().upper():
        raise HTTPException(status.HTTP_403_FORBIDDEN, f"This account is not registered as {role}")

    db.add(m.AuditLog(user_id=user.id, action="LOGIN", entity="user", entity_id=user.id))
    db.commit()
    token = create_access_token(subject=user.email, role=user.role)
    return {"access_token": token, "token_type": "bearer", "user": user_out(user)}


@app.get(f"{API}/auth/me")
def me(user: m.User = Depends(get_current_user)):
    return user_out(user)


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
    finally:
        db.close()
'@

Save 'requirements.txt' @'
fastapi
uvicorn
sqlalchemy
pydantic-settings
python-jose[cryptography]
passlib[bcrypt]
bcrypt==4.0.1
python-multipart
'@

Write-Host 'All backend files created.'