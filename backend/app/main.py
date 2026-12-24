from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.analyzer.code_analyzer import analyze_code

from sqlalchemy.orm import Session
from app.database import get_db
from app.models import AnalysisReport


app = FastAPI(
    title="CodePulse API",
    description="Intelligent Code Quality Analyzer API",
    version="1.0.0",
)


# Allow requests from the local React development server.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://localhost:5175",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CodeAnalysisRequest(BaseModel):
    code: str = Field(
        ...,
        min_length=1,
        max_length=100000,
        description="Python source code to analyze",
    )


@app.get("/")
def root():
    return {
        "success": True,
        "message": "CodePulse API is running!",
    }


@app.get("/health")
def health_check():
    return {
        "success": True,
        "status": "healthy",
    }


@app.post("/api/analyze")
def analyze_source_code(
    request: CodeAnalysisRequest,
    db: Session = Depends(get_db),
):
    try:
        result = analyze_code(request.code)

        report = AnalysisReport(
            filename="main.py",
            quality_score=result.get("quality_score", 0),
            total_issues=result.get("summary", {}).get(
                "total_issues", len(result.get("findings", []))
            ),
            findings=result.get("findings", []),
            metrics=result.get("metrics", {}),
            summary=result.get("summary", {}),
            severity_breakdown=result.get("severity_breakdown", {}),
        )

        db.add(report)
        db.commit()
        db.refresh(report)

        result["report_id"] = report.id

        return result

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error

    except Exception as error:
        # Keep internal exception details out of the response.
        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred during code analysis.",
        ) from error

    db.rollback()

@app.get("/api/reports")
def get_reports(db: Session = Depends(get_db)):
    reports = (
        db.query(AnalysisReport)
        .order_by(AnalysisReport.created_at.desc(), AnalysisReport.id.desc())
        .all()
    )

    return [
        {
            "id": report.id,
            "filename": report.filename,
            "quality_score": report.quality_score,
            "total_issues": report.total_issues,
            "findings": report.findings,
            "metrics": report.metrics,
            "summary": report.summary,
            "severity_breakdown": report.severity_breakdown,
            "created_at": report.created_at,
        }
        for report in reports
    ]

@app.delete("/api/reports")
def clear_reports(db: Session = Depends(get_db)):
    try:
        deleted_count = db.query(AnalysisReport).delete()
        db.commit()

        return {
            "success": True,
            "message": "Analysis history cleared successfully.",
            "deleted_count": deleted_count,
        }

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to clear analysis history.",
        ) from error