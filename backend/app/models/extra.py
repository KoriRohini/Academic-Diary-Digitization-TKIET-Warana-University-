"""Extra tables for Lab, Projects, HOD meetings and meeting responses.

These are NEW tables, so the existing academic_diary.db keeps working:
create_all() simply adds them on the next server start.
"""
from datetime import datetime

from sqlalchemy import Boolean, Column, Date, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint

from app.db.session import Base


class LabExperiment(Base):
    __tablename__ = "lab_experiments"
    id = Column(Integer, primary_key=True)
    allocation_id = Column(Integer, ForeignKey("faculty_course_allocations.id"), index=True)
    experiment_no = Column(Integer, nullable=False)
    title = Column(String(255), nullable=False)
    plan_a = Column(Date, nullable=True)
    done_a = Column(Date, nullable=True)
    plan_b = Column(Date, nullable=True)
    done_b = Column(Date, nullable=True)


class LabMark(Base):
    __tablename__ = "lab_marks"
    id = Column(Integer, primary_key=True)
    allocation_id = Column(Integer, ForeignKey("faculty_course_allocations.id"), index=True)
    student_id = Column(Integer, ForeignKey("students.id"), index=True)
    batch = Column(String(5), default="A1")
    e1 = Column(Float, default=0)
    e2 = Column(Float, default=0)
    e3 = Column(Float, default=0)
    e4 = Column(Float, default=0)
    journal = Column(Float, default=0)
    viva = Column(Float, default=0)


class DiaryProject(Base):
    __tablename__ = "diary_projects"
    id = Column(Integer, primary_key=True)
    guide_id = Column(Integer, ForeignKey("users.id"), index=True)
    title = Column(String(255), nullable=False)
    lead_name = Column(String(120))
    members = Column(Text, default="")          # comma separated names
    phase = Column(String(80), default="Phase I")


class DiaryProjectLog(Base):
    __tablename__ = "diary_project_logs"
    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey("diary_projects.id"), index=True)
    log_date = Column(Date, nullable=False)
    present = Column(String(20), default="")
    agenda = Column(Text, default="")
    guide_remarks = Column(Text, default="")
    signed = Column(Boolean, default=False)


class DeptMeeting(Base):
    __tablename__ = "dept_meetings"
    id = Column(Integer, primary_key=True)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    title = Column(String(255), nullable=False)
    meeting_date = Column(Date, nullable=False)
    meeting_time = Column(String(20), default="")
    venue = Column(String(150), default="")
    attendees = Column(String(255), default="")
    agenda = Column(Text, default="")
    convenor_id = Column(Integer, ForeignKey("users.id"))
    level = Column(String(20), default="Department")   # Department / Institutional
    created_at = Column(DateTime, default=datetime.utcnow)


class MeetingResponse(Base):
    """One row per (meeting, invitee): accepted, or declined with a reason."""
    __tablename__ = "meeting_responses"
    __table_args__ = (UniqueConstraint("meeting_id", "user_id"),)
    id = Column(Integer, primary_key=True)
    meeting_id = Column(Integer, ForeignKey("dept_meetings.id"), index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    status = Column(String(10), nullable=False)        # ACCEPTED / DECLINED
    reason = Column(Text, default="")
    responded_at = Column(DateTime, default=datetime.utcnow)