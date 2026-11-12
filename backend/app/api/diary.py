"""Live-data endpoints for every page of the frontend."""
import re
from datetime import date, datetime, timedelta
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import case, func
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_roles
from app.core.config import settings
from app.db.session import get_db
from app.models import academic as m
from app.models import extra as x

router = APIRouter(prefix=settings.API_V1_STR)

DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
THRESH = settings.DEFAULTER_THRESHOLD_PERCENT
FACULTY = require_roles("FACULTY")
HOD_UP = require_roles("HOD", "DEAN", "ADMIN")
LAB_MAX = {"e1": 10, "e2": 10, "e3": 10, "e4": 10, "journal": 15, "viva": 10}


# ------------------------------------------------------------------ helpers
def iso(d: Optional[date]) -> Optional[str]:
    return d.isoformat() if d else None


def create_default_allocation(db: Session, user: m.User):
    """Gives a new faculty a ready-to-use course. Called from register() and startup only,
    never from a GET request (that caused duplicate allocations)."""
    if db.query(m.FacultyCourseAllocation).filter(m.FacultyCourseAllocation.faculty_id == user.id).first():
        return None
    course = db.query(m.Course).first()
    batch = db.query(m.ClassBatch).first()
    term = db.query(m.Term).first()
    if not (course and batch and term):
        return None
    alloc = m.FacultyCourseAllocation(
        faculty_id=user.id, course_id=course.id, class_batch_id=batch.id,
        term_id=term.id, hours_per_week=4,
    )
    db.add(alloc)
    db.commit()
    db.refresh(alloc)
    return alloc


def alloc_ids(db: Session, user: m.User) -> list[int]:
    q = db.query(m.FacultyCourseAllocation)
    if user.role == "FACULTY":
        rows = q.filter(m.FacultyCourseAllocation.faculty_id == user.id).order_by(m.FacultyCourseAllocation.id).all()
    elif user.role == "HOD":
        rows = (
            q.join(m.Course, m.FacultyCourseAllocation.course_id == m.Course.id)
            .filter(m.Course.department_id == user.department_id)
            .all()
        )
    else:
        rows = q.all()
    return [r.id for r in rows]


def primary_alloc(db: Session, user: m.User) -> m.FacultyCourseAllocation:
    ids = alloc_ids(db, user)
    if not ids:
        raise HTTPException(400, "No course is set up yet. Ask the admin to add a course and class.")
    return db.get(m.FacultyCourseAllocation, ids[0])


def class_students(db: Session, alloc: m.FacultyCourseAllocation) -> list[m.Student]:
    rows = db.query(m.Student).filter(m.Student.class_batch_id == alloc.class_batch_id).all()
    return sorted(rows, key=lambda s: (0, int(s.roll_no)) if str(s.roll_no).isdigit() else (1, str(s.roll_no)))


def att_rows(db: Session, ids: list[int]):
    rows = (
        db.query(
            m.Student.id, m.Student.name,
            func.sum(case((m.AttendanceRecord.status == "P", 1), else_=0)),
            func.count(m.AttendanceRecord.id),
        )
        .join(m.AttendanceRecord, m.AttendanceRecord.student_id == m.Student.id)
        .filter(m.AttendanceRecord.allocation_id.in_(ids))
        .group_by(m.Student.id, m.Student.name)
        .all()
    )
    out = []
    for sid, name, present, total in rows:
        present, total = int(present or 0), int(total or 0)
        out.append({"student_id": sid, "name": name, "present": present, "total": total,
                    "percent": round(present * 100 / total, 1) if total else 0.0})
    return out


def class_label(alloc: m.FacultyCourseAllocation) -> str:
    b = alloc.class_batch
    return f"{b.name} ({b.division})" if b.division else b.name


def context_out(db: Session, user: m.User) -> dict:
    ids = alloc_ids(db, user)
    ctx = {"course": None, "course_code": None, "class": None, "term": None, "year": None,
           "department": user.department.name if user.department else None}
    if user.role == "FACULTY" and ids:
        alloc = db.get(m.FacultyCourseAllocation, ids[0])
        ctx.update(course=alloc.course.name, course_code=alloc.course.code, **{"class": class_label(alloc)})
        term = db.get(m.Term, alloc.term_id)
        if term:
            ctx["term"] = term.name
            year = db.get(m.AcademicYear, term.academic_year_id)
            ctx["year"] = year.label if year else None
    if ctx["term"] is None:  # HOD / Dean: show the current academic year and its latest term
        year = db.query(m.AcademicYear).filter(m.AcademicYear.is_current.is_(True)).first()
        if year:
            ctx["year"] = year.label
            term = db.query(m.Term).filter(m.Term.academic_year_id == year.id).order_by(m.Term.id.desc()).first()
            ctx["term"] = term.name if term else None
    return ctx


# ------------------------------------------------------------------ context + dashboard
@router.get("/me/context")
def my_context(db: Session = Depends(get_db), user: m.User = Depends(get_current_user)):
    return context_out(db, user)


@router.get("/me/dashboard")
def my_dashboard(db: Session = Depends(get_db), user: m.User = Depends(get_current_user)):
    ids = alloc_ids(db, user)
    today = date.today()

    lp = db.query(m.LessonPlan).filter(m.LessonPlan.allocation_id.in_(ids))
    total = lp.count()
    conducted = lp.filter(m.LessonPlan.conducted_date.isnot(None)).count()
    overdue = (
        lp.filter(m.LessonPlan.conducted_date.is_(None), m.LessonPlan.planned_date < today)
        .order_by(m.LessonPlan.lecture_no).all()
    )

    rows = att_rows(db, ids)
    avg = round(sum(r["percent"] for r in rows) / len(rows), 1) if rows else 0.0
    defaulters = [r for r in rows if r["percent"] < THRESH]

    groups = db.query(x.DiaryProject).filter(x.DiaryProject.guide_id == user.id).all()
    gids = [g.id for g in groups]
    week_logs = 0
    unsigned = 0
    if gids:
        week_logs = db.query(x.DiaryProjectLog).filter(
            x.DiaryProjectLog.project_id.in_(gids), x.DiaryProjectLog.log_date >= today - timedelta(days=7)).count()
        unsigned = db.query(x.DiaryProjectLog).filter(
            x.DiaryProjectLog.project_id.in_(gids), x.DiaryProjectLog.signed.is_(False)).count()

    slots = []
    if today.weekday() < 6:
        entries = (
            db.query(m.TimetableEntry)
            .filter(m.TimetableEntry.allocation_id.in_(ids), m.TimetableEntry.day_of_week == today.weekday())
            .order_by(m.TimetableEntry.start_time).all()
        )
        slots = [{"id": e.id, "start_time": e.start_time, "end_time": e.end_time, "room": e.room,
                  "course": e.allocation.course.name, "class": e.allocation.class_batch.name} for e in entries]

    alerts = []
    if overdue:
        first = overdue[0]
        alerts.append({"tab": "lessonplan", "text": f"Lecture {first.lecture_no} — conducted date not recorded"
                       + (f" (+{len(overdue) - 1} more)" if len(overdue) > 1 else ""), "action": "Fix"})
    if defaulters:
        alerts.append({"tab": "attendance", "text": f"{len(defaulters)} student(s) below {THRESH:.0f}% attendance",
                       "action": "Review"})
    if unsigned:
        alerts.append({"tab": "projects", "text": f"{unsigned} project meeting log(s) awaiting sign-off", "action": "Open"})

    return {
        "user": {"full_name": user.full_name, "role": user.role},
        "context": context_out(db, user),
        "stats": {"total_lectures": total, "conducted": conducted, "overdue": len(overdue),
                  "avg_attendance": avg, "students": len(rows), "defaulters": len(defaulters),
                  "project_groups": len(groups), "logs_this_week": week_logs},
        "today_slots": slots,
        "alerts": alerts,
    }


# ------------------------------------------------------------------ timetable
class SlotIn(BaseModel):
    day: Literal["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    start_time: str
    end_time: str
    room: str = ""


@router.get("/timetable/week")
def timetable_week(db: Session = Depends(get_db), user: m.User = Depends(get_current_user)):
    ids = alloc_ids(db, user)
    rows = (
        db.query(m.TimetableEntry).filter(m.TimetableEntry.allocation_id.in_(ids))
        .order_by(m.TimetableEntry.start_time, m.TimetableEntry.day_of_week).all()
    )
    return [{"id": e.id, "day": DAYS[e.day_of_week], "start_time": e.start_time, "end_time": e.end_time,
             "room": e.room, "course": e.allocation.course.name, "course_type": e.allocation.course.course_type,
             "class": e.allocation.class_batch.name} for e in rows]


@router.post("/timetable/entries", status_code=201)
def add_slot(data: SlotIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    pat = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")
    if not (pat.match(data.start_time) and pat.match(data.end_time)):
        raise HTTPException(400, "Time must be HH:MM (24-hour)")
    if data.end_time <= data.start_time:
        raise HTTPException(400, "End time must be after start time")
    alloc = primary_alloc(db, user)
    day_idx = DAYS.index(data.day)
    # Overlap check: HH:MM strings are zero-padded, so string comparison is correct.
    clash = db.query(m.TimetableEntry).filter(
        m.TimetableEntry.allocation_id.in_(alloc_ids(db, user)),
        m.TimetableEntry.day_of_week == day_idx,
        m.TimetableEntry.start_time < data.end_time,
        m.TimetableEntry.end_time > data.start_time,
    ).first()
    if clash:
        raise HTTPException(409, f"Overlaps with {clash.start_time}–{clash.end_time} on {data.day}")
    db.add(m.TimetableEntry(allocation_id=alloc.id, day_of_week=day_idx,
                            start_time=data.start_time, end_time=data.end_time, room=data.room.strip()))
    db.commit()
    return {"ok": True}


@router.delete("/timetable/entries/{entry_id}")
def delete_slot(entry_id: int, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    e = db.get(m.TimetableEntry, entry_id)
    if not e or e.allocation_id not in alloc_ids(db, user):
        raise HTTPException(404, "Slot not found")
    db.delete(e)
    db.commit()
    return {"ok": True}


# ------------------------------------------------------------------ lesson plan
class LessonIn(BaseModel):
    topic: str
    teaching_method: str = "Lecture"
    planned_date: date
    unit: str = ""


class ConductedIn(BaseModel):
    conducted_date: Optional[date] = None


def lesson_row(l: m.LessonPlan) -> dict:
    return {"id": l.id, "lecture_no": l.lecture_no, "unit": l.unit, "topic": l.topic,
            "teaching_method": l.teaching_method, "planned_date": iso(l.planned_date),
            "conducted_date": iso(l.conducted_date), "remarks": l.remarks}


@router.get("/lesson-plans/full")
def lessons_full(db: Session = Depends(get_db), user: m.User = Depends(get_current_user)):
    ids = alloc_ids(db, user)
    rows = db.query(m.LessonPlan).filter(m.LessonPlan.allocation_id.in_(ids)).order_by(
        m.LessonPlan.lecture_no).all()
    return [lesson_row(r) for r in rows]


@router.post("/lesson-plans", status_code=201)
def add_lesson(data: LessonIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    if not data.topic.strip():
        raise HTTPException(400, "Topic is required")
    alloc = primary_alloc(db, user)
    last = db.query(func.max(m.LessonPlan.lecture_no)).filter(m.LessonPlan.allocation_id == alloc.id).scalar() or 0
    lp = m.LessonPlan(allocation_id=alloc.id, lecture_no=last + 1, unit=data.unit or None, topic=data.topic.strip(),
                      teaching_method=data.teaching_method, planned_date=data.planned_date)
    db.add(lp)
    db.commit()
    db.refresh(lp)
    return lesson_row(lp)


@router.put("/lesson-plans/{lesson_id}/conducted")
def set_conducted(lesson_id: int, data: ConductedIn, db: Session = Depends(get_db),
                  user: m.User = Depends(FACULTY)):
    lp = db.get(m.LessonPlan, lesson_id)
    if not lp or lp.allocation_id not in alloc_ids(db, user):
        raise HTTPException(404, "Lesson not found")
    lp.conducted_date = data.conducted_date
    db.add(m.AuditLog(user_id=user.id, action="UPDATE", entity="lesson_plan", entity_id=lp.id))
    db.commit()
    return lesson_row(lp)


class OutcomeIn(BaseModel):
    code: str
    description: str = ""


class ResultIn(BaseModel):
    exam_type: str
    appeared: int
    passed: int
    remarks: str = ""


@router.get("/courses/outcomes")
def list_outcomes(db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    alloc = primary_alloc(db, user)
    rows = db.query(m.CourseOutcome).filter(m.CourseOutcome.course_id == alloc.course_id).order_by(
        m.CourseOutcome.code).all()
    return [{"id": r.id, "code": r.code, "description": r.description} for r in rows]


@router.post("/courses/outcomes", status_code=201)
def add_outcome(data: OutcomeIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    alloc = primary_alloc(db, user)
    if not data.code.strip():
        raise HTTPException(400, "Code is required (e.g. CO1)")
    db.add(m.CourseOutcome(course_id=alloc.course_id, code=data.code.strip().upper(), description=data.description))
    db.commit()
    return {"ok": True}


@router.get("/results")
def list_results(db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    ids = alloc_ids(db, user)
    rows = db.query(m.ResultAnalysis).filter(m.ResultAnalysis.allocation_id.in_(ids)).order_by(
        m.ResultAnalysis.id).all()
    return [{"id": r.id, "exam_type": r.exam_type, "appeared": r.appeared, "passed": r.passed,
             "pass_percent": r.pass_percent, "remarks": r.remarks} for r in rows]


@router.post("/results", status_code=201)
def add_result(data: ResultIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    if data.appeared <= 0 or data.passed < 0 or data.passed > data.appeared:
        raise HTTPException(400, "Passed must be between 0 and appeared")
    alloc = primary_alloc(db, user)
    db.add(m.ResultAnalysis(allocation_id=alloc.id, exam_type=data.exam_type.strip(), appeared=data.appeared,
                            passed=data.passed, pass_percent=round(data.passed * 100 / data.appeared, 1),
                            remarks=data.remarks))
    db.commit()
    return {"ok": True}


# ------------------------------------------------------------------ students + attendance
class StudentIn(BaseModel):
    roll_no: str
    name: str


class MarkIn(BaseModel):
    student_id: int
    lecture_date: date
    status: Optional[Literal["P", "A"]] = None


class DateIn(BaseModel):
    lecture_date: date


@router.post("/students", status_code=201)
def add_student(data: StudentIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    alloc = primary_alloc(db, user)
    roll, name = data.roll_no.strip(), data.name.strip()
    if not roll or not name:
        raise HTTPException(400, "Roll number and name are required")
    if db.query(m.Student).filter(m.Student.class_batch_id == alloc.class_batch_id, m.Student.roll_no == roll).first():
        raise HTTPException(409, "That roll number already exists in this class")
    db.add(m.Student(class_batch_id=alloc.class_batch_id, roll_no=roll, name=name))
    db.commit()
    return {"ok": True}


@router.get("/attendance/register")
def attendance_register(db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    alloc = primary_alloc(db, user)
    students = class_students(db, alloc)
    recs = db.query(m.AttendanceRecord).filter(m.AttendanceRecord.allocation_id == alloc.id).all()
    sessions = sorted({r.lecture_date for r in recs})
    lookup = {(r.student_id, r.lecture_date): r.status for r in recs}
    target = db.query(m.LessonPlan).filter(m.LessonPlan.allocation_id == alloc.id).count()
    return {
        "course": alloc.course.name, "course_code": alloc.course.code, "class": class_label(alloc),
        "target_lectures": target,
        "sessions": [d.isoformat() for d in sessions],
        "students": [{"student_id": s.id, "roll_no": s.roll_no, "name": s.name,
                      "records": [lookup.get((s.id, d)) for d in sessions]} for s in students],
    }


@router.put("/attendance/mark")
def attendance_mark(data: MarkIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    alloc = primary_alloc(db, user)
    stu = db.get(m.Student, data.student_id)
    if not stu or stu.class_batch_id != alloc.class_batch_id:
        raise HTTPException(404, "Student not found in your class")
    rec = db.query(m.AttendanceRecord).filter(
        m.AttendanceRecord.allocation_id == alloc.id, m.AttendanceRecord.student_id == stu.id,
        m.AttendanceRecord.lecture_date == data.lecture_date).first()
    if data.status is None:
        if rec:
            db.delete(rec)
    elif rec:
        rec.status = data.status
    else:
        db.add(m.AttendanceRecord(allocation_id=alloc.id, student_id=stu.id, lecture_date=data.lecture_date,
                                  status=data.status))
    db.commit()
    return {"ok": True}


@router.post("/attendance/sessions", status_code=201)
def attendance_add_session(data: DateIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    """New class day: every student without a mark for that date is set Present."""
    return _fill_present(db, user, data.lecture_date, overwrite=False)


@router.put("/attendance/mark-all")
def attendance_mark_all(data: DateIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    return _fill_present(db, user, data.lecture_date, overwrite=True)


def _fill_present(db: Session, user: m.User, day: date, overwrite: bool):
    alloc = primary_alloc(db, user)
    existing = {r.student_id: r for r in db.query(m.AttendanceRecord).filter(
        m.AttendanceRecord.allocation_id == alloc.id, m.AttendanceRecord.lecture_date == day)}
    for s in class_students(db, alloc):
        rec = existing.get(s.id)
        if rec is None:
            db.add(m.AttendanceRecord(allocation_id=alloc.id, student_id=s.id, lecture_date=day, status="P"))
        elif overwrite:
            rec.status = "P"
    db.commit()
    return {"ok": True}


# ------------------------------------------------------------------ laboratory
class ExperimentIn(BaseModel):
    title: str
    plan_a: Optional[date] = None
    plan_b: Optional[date] = None


class DoneIn(BaseModel):
    group: Literal["A", "B"]
    done_date: Optional[date] = None


class MarkFieldIn(BaseModel):
    field: Literal["e1", "e2", "e3", "e4", "journal", "viva"]
    value: float


class BatchIn(BaseModel):
    batch: Literal["A1", "A2", "B1"]


@router.get("/lab")
def lab_overview(db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    alloc = primary_alloc(db, user)
    students = class_students(db, alloc)
    marks = {r.student_id: r for r in db.query(x.LabMark).filter(x.LabMark.allocation_id == alloc.id)}
    created = False
    cycle = ["A1", "A2", "B1"]
    for i, s in enumerate(students):
        if s.id not in marks:
            marks[s.id] = x.LabMark(allocation_id=alloc.id, student_id=s.id, batch=cycle[i % 3])
            db.add(marks[s.id])
            created = True
    if created:
        db.commit()
    exps = db.query(x.LabExperiment).filter(x.LabExperiment.allocation_id == alloc.id).order_by(
        x.LabExperiment.experiment_no).all()
    return {
        "course": alloc.course.name,
        "experiments": [{"id": e.id, "no": e.experiment_no, "title": e.title, "plan_a": iso(e.plan_a),
                         "done_a": iso(e.done_a), "plan_b": iso(e.plan_b), "done_b": iso(e.done_b)} for e in exps],
        "students": [{"student_id": s.id, "roll_no": s.roll_no, "name": s.name, "batch": marks[s.id].batch,
                      **{k: marks[s.id].__getattribute__(k) or 0 for k in LAB_MAX}} for s in students],
    }


@router.post("/lab/experiments", status_code=201)
def lab_add_experiment(data: ExperimentIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    if not data.title.strip():
        raise HTTPException(400, "Title is required")
    alloc = primary_alloc(db, user)
    last = db.query(func.max(x.LabExperiment.experiment_no)).filter(
        x.LabExperiment.allocation_id == alloc.id).scalar() or 0
    db.add(x.LabExperiment(allocation_id=alloc.id, experiment_no=last + 1, title=data.title.strip(),
                           plan_a=data.plan_a, plan_b=data.plan_b))
    db.commit()
    return {"ok": True}


@router.put("/lab/experiments/{exp_id}/done")
def lab_mark_done(exp_id: int, data: DoneIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    e = db.get(x.LabExperiment, exp_id)
    if not e or e.allocation_id not in alloc_ids(db, user):
        raise HTTPException(404, "Experiment not found")
    if data.group == "A":
        e.done_a = data.done_date
    else:
        e.done_b = data.done_date
    db.commit()
    return {"ok": True}


def _lab_mark(db: Session, user: m.User, student_id: int) -> x.LabMark:
    alloc = primary_alloc(db, user)
    row = db.query(x.LabMark).filter(x.LabMark.allocation_id == alloc.id, x.LabMark.student_id == student_id).first()
    if not row:
        raise HTTPException(404, "Student not found")
    return row


@router.patch("/lab/marks/{student_id}")
def lab_set_mark(student_id: int, data: MarkFieldIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    row = _lab_mark(db, user, student_id)
    setattr(row, data.field, max(0.0, min(float(LAB_MAX[data.field]), data.value)))
    db.commit()
    return {"ok": True, "value": getattr(row, data.field)}


@router.put("/lab/marks/{student_id}/batch")
def lab_set_batch(student_id: int, data: BatchIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    row = _lab_mark(db, user, student_id)
    row.batch = data.batch
    db.commit()
    return {"ok": True}


# ------------------------------------------------------------------ projects
class GroupIn(BaseModel):
    title: str
    lead_name: str = ""
    members: list[str] = []
    phase: str = "Phase I"


class LogIn(BaseModel):
    log_date: date
    present: str = ""
    agenda: str
    guide_remarks: str = ""


class SignIn(BaseModel):
    signed: bool


def group_out(db: Session, g: x.DiaryProject) -> dict:
    logs = db.query(x.DiaryProjectLog).filter(x.DiaryProjectLog.project_id == g.id).order_by(
        x.DiaryProjectLog.log_date.desc(), x.DiaryProjectLog.id.desc()).all()
    return {"id": g.id, "title": g.title, "lead": g.lead_name,
            "members": [s for s in (g.members or "").split(",") if s.strip()], "phase": g.phase,
            "logs": [{"id": l.id, "log_date": iso(l.log_date), "present": l.present, "agenda": l.agenda,
                      "guide_remarks": l.guide_remarks, "signed": bool(l.signed)} for l in logs]}


@router.get("/projects/groups")
def project_groups(db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    rows = db.query(x.DiaryProject).filter(x.DiaryProject.guide_id == user.id).order_by(x.DiaryProject.id).all()
    return {"guide": user.full_name, "groups": [group_out(db, g) for g in rows]}


@router.post("/projects/groups", status_code=201)
def add_group(data: GroupIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    if not data.title.strip():
        raise HTTPException(400, "Project title is required")
    members = [s.strip() for s in data.members if s.strip()]
    g = x.DiaryProject(guide_id=user.id, title=data.title.strip(), lead_name=data.lead_name.strip() or (members[0] if members else ""),
                       members=",".join(members), phase=data.phase.strip() or "Phase I")
    db.add(g)
    db.commit()
    db.refresh(g)
    return group_out(db, g)


def _own_group(db: Session, user: m.User, gid: int) -> x.DiaryProject:
    g = db.get(x.DiaryProject, gid)
    if not g or g.guide_id != user.id:
        raise HTTPException(404, "Project group not found")
    return g


@router.post("/projects/groups/{gid}/logs", status_code=201)
def add_log(gid: int, data: LogIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    g = _own_group(db, user, gid)
    if not data.agenda.strip():
        raise HTTPException(400, "Describe the work discussed")
    db.add(x.DiaryProjectLog(project_id=g.id, log_date=data.log_date, present=data.present.strip(),
                             agenda=data.agenda.strip(), guide_remarks=data.guide_remarks.strip(), signed=False))
    db.commit()
    return group_out(db, g)


@router.put("/projects/logs/{log_id}/sign")
def sign_log(log_id: int, data: SignIn, db: Session = Depends(get_db), user: m.User = Depends(FACULTY)):
    log = db.get(x.DiaryProjectLog, log_id)
    if not log:
        raise HTTPException(404, "Log not found")
    _own_group(db, user, log.project_id)
    log.signed = data.signed
    db.commit()
    return {"ok": True}


# ------------------------------------------------------------------ HOD / Dean oversight
class MeetingIn(BaseModel):
    title: str
    meeting_date: date
    meeting_time: str = ""
    venue: str = ""
    attendees: str = ""
    agenda: str = ""


def _faculty_audit(db: Session, alloc: m.FacultyCourseAllocation) -> dict:
    today = date.today()
    lp = db.query(m.LessonPlan).filter(m.LessonPlan.allocation_id == alloc.id)
    planned = lp.count()
    conducted = lp.filter(m.LessonPlan.conducted_date.isnot(None)).count()
    pct = round(conducted * 100 / planned) if planned else 0
    rows = att_rows(db, [alloc.id])
    avg = round(sum(r["percent"] for r in rows) / len(rows)) if rows else 0
    status = "No plan yet" if not planned else "Compliant" if pct >= 90 else "Pending Review" if pct >= 75 else "Lagging"

    def lesson_on(field, day):
        l = lp.filter(field == day).order_by(m.LessonPlan.lecture_no).first()
        return {"lecture_no": l.lecture_no, "topic": l.topic, "date": iso(day)} if l else None

    slots = []
    if today.weekday() < 6:
        slots = [{"start_time": e.start_time, "end_time": e.end_time, "room": e.room} for e in
                 db.query(m.TimetableEntry).filter(m.TimetableEntry.allocation_id == alloc.id,
                                                   m.TimetableEntry.day_of_week == today.weekday())
                 .order_by(m.TimetableEntry.start_time)]
    return {
        "id": alloc.id, "name": alloc.faculty.full_name, "email": alloc.faculty.email,
        "course": alloc.course.name, "class": class_label(alloc),
        "planned": planned, "conducted": conducted, "delivery_percent": pct,
        "avg_attendance": avg, "students": len(rows), "status": status,
        "yesterday": lesson_on(m.LessonPlan.conducted_date, today - timedelta(days=1)),
        "today_conducted": lesson_on(m.LessonPlan.conducted_date, today),
        "today_planned": lesson_on(m.LessonPlan.planned_date, today),
        "tomorrow": lesson_on(m.LessonPlan.planned_date, today + timedelta(days=1)),
        "today_slots": slots,
    }


@router.get("/hod/overview")
def hod_overview(db: Session = Depends(get_db), user: m.User = Depends(HOD_UP)):
    q = db.query(m.Department)
    if user.role == "HOD":
        q = q.filter(m.Department.id == user.department_id)
    out = []
    for d in q.order_by(m.Department.id).all():
        allocs = (
            db.query(m.FacultyCourseAllocation)
            .join(m.Course, m.FacultyCourseAllocation.course_id == m.Course.id)
            .filter(m.Course.department_id == d.id).all()
        )
        faculty = [_faculty_audit(db, a) for a in allocs]
        hod = db.query(m.User).filter(m.User.role == "HOD", m.User.department_id == d.id,
                                      m.User.is_active.is_(True)).first()
        withplan = [f for f in faculty if f["planned"]]
        withatt = [f for f in faculty if f["students"]]
        out.append({
            "id": d.id, "code": d.code, "name": d.name,
            "hod": {"name": hod.full_name, "email": hod.email, "employee_code": hod.employee_code} if hod else None,
            "faculty_count": db.query(m.User).filter(m.User.role == "FACULTY", m.User.department_id == d.id).count(),
            "avg_delivery": round(sum(f["delivery_percent"] for f in withplan) / len(withplan)) if withplan else 0,
            "avg_attendance": round(sum(f["avg_attendance"] for f in withatt) / len(withatt)) if withatt else 0,
            "faculty": faculty,
        })
    return {"viewer": {"name": user.full_name, "role": user.role}, "departments": out}


def meeting_out(db: Session, mt: x.DeptMeeting) -> dict:
    conv = db.get(m.User, mt.convenor_id) if mt.convenor_id else None
    return {"id": mt.id, "title": mt.title, "date": iso(mt.meeting_date), "time": mt.meeting_time,
            "venue": mt.venue, "attendees": mt.attendees, "agenda": mt.agenda, "level": mt.level,
            "convenor": conv.full_name if conv else ""}


@router.get("/hod/meetings")
def list_meetings(db: Session = Depends(get_db), user: m.User = Depends(HOD_UP)):
    q = db.query(x.DeptMeeting)
    if user.role == "HOD":
        q = q.filter((x.DeptMeeting.department_id == user.department_id) | (x.DeptMeeting.level == "Institutional"))
    rows = q.order_by(x.DeptMeeting.meeting_date.desc(), x.DeptMeeting.id.desc()).all()
    return [{**meeting_out(db, r), "summary": meeting_summary(db, r)} for r in rows]


@router.post("/hod/meetings", status_code=201)
def create_meeting(data: MeetingIn, db: Session = Depends(get_db), user: m.User = Depends(HOD_UP)):
    if not data.title.strip():
        raise HTTPException(400, "Meeting title is required")
    institutional = user.role in ("DEAN", "ADMIN")
    mt = x.DeptMeeting(department_id=None if institutional else user.department_id, title=data.title.strip(),
                       meeting_date=data.meeting_date, meeting_time=data.meeting_time, venue=data.venue,
                       attendees=data.attendees, agenda=data.agenda or "Routine agenda item.",
                       convenor_id=user.id, level="Institutional" if institutional else "Department")
    db.add(mt)
    db.commit()
    db.refresh(mt)
    return meeting_out(db, mt)


@router.get("/me/meetings")
def my_meetings(db: Session = Depends(get_db), user: m.User = Depends(get_current_user)):
    """Upcoming meetings visible to the logged-in user (powers the bell in the header).
    Faculty see their own department's meetings; HOD sees department + institutional; Dean/Admin see all."""
    q = db.query(x.DeptMeeting).filter(x.DeptMeeting.meeting_date >= date.today())
    if user.role == "FACULTY":
        if user.department_id is None:
            return []
        q = q.filter(x.DeptMeeting.department_id == user.department_id)
    elif user.role == "HOD":
        q = q.filter((x.DeptMeeting.department_id == user.department_id) | (x.DeptMeeting.level == "Institutional"))
    rows = q.order_by(x.DeptMeeting.meeting_date, x.DeptMeeting.id).limit(20).all()
    return [meeting_for_user(db, r, user) for r in rows]


@router.get("/me/meetings/accepted")
def my_accepted_meetings(db: Session = Depends(get_db), user: m.User = Depends(get_current_user)):
    """Meetings this user accepted (shown on the Projects & Seminars page)."""
    rows = (
        db.query(x.DeptMeeting)
        .join(x.MeetingResponse, x.MeetingResponse.meeting_id == x.DeptMeeting.id)
        .filter(x.MeetingResponse.user_id == user.id, x.MeetingResponse.status == "ACCEPTED")
        .order_by(x.DeptMeeting.meeting_date.desc(), x.DeptMeeting.id.desc()).all()
    )
    return [meeting_for_user(db, r, user) for r in rows]


class RespondIn(BaseModel):
    status: Literal["ACCEPTED", "DECLINED"]
    reason: str = ""


def _meeting_visible(user: m.User, mt: x.DeptMeeting) -> bool:
    if user.role == "FACULTY":
        return mt.department_id is not None and mt.department_id == user.department_id
    if user.role == "HOD":
        return mt.department_id == user.department_id or mt.level == "Institutional"
    return True


def meeting_for_user(db: Session, mt: x.DeptMeeting, user: m.User) -> dict:
    """Meeting plus this user's own response (if any) and whether they may respond."""
    out = meeting_out(db, mt)
    r = db.query(x.MeetingResponse).filter(
        x.MeetingResponse.meeting_id == mt.id, x.MeetingResponse.user_id == user.id).first()
    out["my_response"] = {"status": r.status, "reason": r.reason or ""} if r else None
    out["can_respond"] = user.role in ("FACULTY", "HOD") and mt.convenor_id != user.id
    return out


def meeting_summary(db: Session, mt: x.DeptMeeting) -> dict:
    """Who accepted, who declined (with reason) and who has not answered yet."""
    if mt.department_id is not None:
        invitees = db.query(m.User).filter(
            m.User.role == "FACULTY", m.User.department_id == mt.department_id, m.User.is_active.is_(True)).all()
    else:  # institutional meeting: invitees are the HODs
        invitees = db.query(m.User).filter(m.User.role == "HOD", m.User.is_active.is_(True)).all()
    resp = {r.user_id: r for r in db.query(x.MeetingResponse).filter(x.MeetingResponse.meeting_id == mt.id)}
    accepted, declined, pending = [], [], []
    for u in invitees:
        r = resp.get(u.id)
        if r is None:
            pending.append(u.full_name)
        elif r.status == "ACCEPTED":
            accepted.append(u.full_name)
        else:
            declined.append({"name": u.full_name, "reason": r.reason or "",
                             "at": r.responded_at.isoformat() if r.responded_at else None})
    return {"invited": len(invitees), "accepted": accepted, "declined": declined, "pending": pending}


@router.put("/meetings/{meeting_id}/respond")
def respond_meeting(meeting_id: int, data: RespondIn, db: Session = Depends(get_db),
                    user: m.User = Depends(require_roles("FACULTY", "HOD"))):
    mt = db.get(x.DeptMeeting, meeting_id)
    if not mt or not _meeting_visible(user, mt):
        raise HTTPException(404, "Meeting not found")
    if mt.convenor_id == user.id:
        raise HTTPException(400, "You convened this meeting")
    reason = data.reason.strip()
    if data.status == "DECLINED" and len(reason) < 3:
        raise HTTPException(400, "Please give a reason for not attending")
    row = db.query(x.MeetingResponse).filter(
        x.MeetingResponse.meeting_id == mt.id, x.MeetingResponse.user_id == user.id).first()
    if not row:
        row = x.MeetingResponse(meeting_id=mt.id, user_id=user.id, status=data.status)
        db.add(row)
    row.status = data.status
    row.reason = reason if data.status == "DECLINED" else ""
    row.responded_at = datetime.utcnow()
    db.add(m.AuditLog(user_id=user.id, action=f"MEETING_{data.status}", entity="meeting", entity_id=mt.id))
    db.commit()
    return {"ok": True, "status": row.status}


# ------------------------------------------------------------------ reports
@router.get("/reports/summary")
def reports_summary(db: Session = Depends(get_db), user: m.User = Depends(get_current_user)):
    ids = alloc_ids(db, user)
    lp = db.query(m.LessonPlan).filter(m.LessonPlan.allocation_id.in_(ids))
    planned = lp.count()
    conducted = lp.filter(m.LessonPlan.conducted_date.isnot(None)).count()
    rows = att_rows(db, ids)
    avg = round(sum(r["percent"] for r in rows) / len(rows), 1) if rows else 0.0

    exps = db.query(x.LabExperiment).filter(x.LabExperiment.allocation_id.in_(ids))
    gq = db.query(x.DiaryProject)
    if user.role == "FACULTY":
        gq = gq.filter(x.DiaryProject.guide_id == user.id)
    gids = [g.id for g in gq.all()]
    logs = db.query(x.DiaryProjectLog).filter(x.DiaryProjectLog.project_id.in_(gids)) if gids else None

    hod = None
    if user.department_id:
        hod = db.query(m.User).filter(m.User.role == "HOD", m.User.department_id == user.department_id,
                                      m.User.is_active.is_(True)).first()
    scope = {"FACULTY": "faculty", "HOD": "department"}.get(user.role, "institution")
    return {
        "scope": scope, "owner": user.full_name, "role": user.role,
        "department": user.department.name if user.department else None,
        "hod_name": hod.full_name if hod else None,
        "context": context_out(db, user),
        "lectures": {"planned": planned, "conducted": conducted},
        "attendance": {"average": avg, "students": len(rows),
                       "defaulters": len([r for r in rows if r["percent"] < THRESH])},
        "lab": {"experiments": exps.count(), "done_a": exps.filter(x.LabExperiment.done_a.isnot(None)).count(),
                "done_b": exps.filter(x.LabExperiment.done_b.isnot(None)).count()},
        "projects": {"groups": len(gids), "logs": logs.count() if logs is not None else 0,
                     "signed": logs.filter(x.DiaryProjectLog.signed.is_(True)).count() if logs is not None else 0},
        "generated_on": date.today().isoformat(),
    }