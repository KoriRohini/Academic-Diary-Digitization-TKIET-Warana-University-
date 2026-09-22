from sqlalchemy import Column, Integer, String, Boolean
from app.db.session import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="FACULTY", nullable=False)
    department = Column(String, nullable=False)
    designation = Column(String, default="Assistant Professor")
    is_active = Column(Boolean, default=True)