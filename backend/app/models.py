from sqlalchemy import Column, Integer, String, DateTime, JSON, Float
from sqlalchemy.sql import func
from app.database import Base


class AnalysisReport(Base):
    __tablename__ = "analysis_reports"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False, default="main.py")
    quality_score = Column(Float, nullable=False)
    total_issues = Column(Integer, nullable=False, default=0)
    findings = Column(JSON, nullable=False)
    metrics = Column(JSON, nullable=False)
    summary = Column(JSON, nullable=False)
    severity_breakdown = Column(JSON, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )