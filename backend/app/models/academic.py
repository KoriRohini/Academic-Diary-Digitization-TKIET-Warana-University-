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