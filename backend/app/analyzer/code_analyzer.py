import ast
import json
import subprocess
import tempfile
from pathlib import Path

from radon.complexity import cc_visit
from radon.metrics import mi_visit


def analyze_code(source_code: str) -> dict:
    """
    Analyze Python source code using Ruff, Pylint, and Radon.

    Returns code-quality findings and complexity metrics.
    """

    if not source_code or not source_code.strip():
        raise ValueError("Source code cannot be empty.")

    # Validate Python syntax before running analysis tools.
    try:
        ast.parse(source_code)
    except SyntaxError as error:
        return {
            "success": False,
            "message": "The submitted code contains a syntax error.",
            "quality_score": 0,
            "findings": [
                {
                    "tool": "Python",
                    "type": "syntax_error",
                    "severity": "error",
                    "message": error.msg,
                    "line": error.lineno,
                    "column": error.offset,
                }
            ],
            "metrics": {
                "lines_of_code": len(source_code.splitlines()),
                "function_count": 0,
                "average_complexity": 0,
            },
        }

    findings = []

    source_lines = source_code.splitlines()
    comment_lines = [
        line for line in source_lines
        if line.strip().startswith("#")
    ]

    metrics = {
        "lines_of_code": len(source_lines),
        "blank_lines": sum(1 for line in source_lines if not line.strip()),
        "comment_lines": len(comment_lines),
        "function_count": 0,
        "class_count": 0,
        "average_complexity": 0,
        "maximum_complexity": 0,
        "maintainability_index": 0,
    }

    # Use a temporary directory so submitted code is not saved
    # inside the project's source folders.
    with tempfile.TemporaryDirectory() as temp_dir:
        file_path = Path(temp_dir) / "submitted_code.py"
        file_path.write_text(source_code, encoding="utf-8")

        # Run Ruff.
        try:
            result = subprocess.run(
                [
                    "ruff",
                    "check",
                    "--output-format",
                    "json",
                    str(file_path),
                ],
                capture_output=True,
                text=True,
                timeout=15,
                check=False,
            )

            if result.stdout.strip():
                try:
                    ruff_findings = json.loads(result.stdout)

                    for issue in ruff_findings:
                        findings.append(
                            {
                                "tool": "Ruff",
                                "rule": issue.get("code"),
                                "type": "lint",
                                "severity": "warning",
                                "message": issue.get("message"),
                                "line": issue.get("location", {}).get("row"),
                                "column": issue.get("location", {}).get("column"),
                            }
                        )
                except json.JSONDecodeError:
                    findings.append(
                        {
                            "tool": "Ruff",
                            "type": "tool_error",
                            "severity": "warning",
                            "message": "Ruff returned an unreadable report.",
                            "line": None,
                            "column": None,
                        }
                    )

        except (OSError, subprocess.TimeoutExpired) as error:
            findings.append(
                {
                    "tool": "Ruff",
                    "type": "tool_error",
                    "severity": "warning",
                    "message": f"Ruff could not complete analysis: {type(error).__name__}",
                    "line": None,
                    "column": None,
                }
            )

        # Run Pylint.
        try:
            result = subprocess.run(
                [
                    "pylint",
                    "--output-format=json",
                    "--score=n",
                    "--reports=n",
                    str(file_path),
                ],
                capture_output=True,
                text=True,
                timeout=20,
                check=False,
            )

            if result.stdout.strip():
                try:
                    pylint_findings = json.loads(result.stdout)

                    for issue in pylint_findings:
                        findings.append(
                            {
                                "tool": "Pylint",
                                "rule": issue.get("message-id"),
                                "type": issue.get("type"),
                                "severity": issue.get("type", "warning").lower(),
                                "message": issue.get("message"),
                                "line": issue.get("line"),
                                "column": issue.get("column"),
                            }
                        )
                except json.JSONDecodeError:
                    findings.append(
                        {
                            "tool": "Pylint",
                            "type": "tool_error",
                            "severity": "warning",
                            "message": "Pylint returned an unreadable report.",
                            "line": None,
                            "column": None,
                        }
                    )

        except (OSError, subprocess.TimeoutExpired) as error:
            findings.append(
                {
                    "tool": "Pylint",
                    "type": "tool_error",
                    "severity": "warning",
                    "message": f"Pylint could not complete analysis: {type(error).__name__}",
                    "line": None,
                    "column": None,
                }
            )

    # Calculate cyclomatic complexity and maintainabilty using Radon.
    try:
        blocks = cc_visit(source_code)

        complexities = [block.complexity for block in blocks]

        metrics["function_count"] = sum(
            1
            for block in blocks
            if block.__class__.__name__ in ("Function", "AsyncFunction")
        )

        metrics["class_count"] = sum(
            1 for node in ast.walk(ast.parse(source_code))
            if isinstance(node, ast.ClassDef)
        )

        metrics["average_complexity"] = (
            round(sum(complexities) / len(complexities), 2)
            if complexities
            else 0
        )

        metrics["maximum_complexity"] = (
            max(complexities) if complexities else 0
        )

        metrics["maintainability_index"] = round(
            mi_visit(source_code, multi=True), 2
        )

        for block in blocks:
            if block.complexity > 10:
                findings.append(
                    {
                        "tool": "Radon",
                        "rule": "high-complexity",
                        "type": "complexity",
                        "severity": "warning",
                        "message": (
                            f"'{block.name}' has cyclomatic complexity "
                            f"{block.complexity}. Consider simplifying it."
                        ),
                        "line": block.lineno,
                        "column": None,
                    }
                )

    except Exception:
        findings.append(
            {
                "tool": "Radon",
                "type": "tool_error",
                "severity": "warning",
                "message": "Radon could not calculate code metrics.",
                "line": None,
                "column": None,
            }
        )

    #Calculate the CodePulse quality score.
    severity_deductions ={
        "fatal": 15,
        "error": 10,
        "warning": 5,
        "refactor": 3,
        "convention": 2,
        "information": 1,
    }

    total_deduction = sum(
        severity_deductions.get(
            issue.get("severity", "").lower(),
            0,
        )
        for issue in findings
        if issue.get("type") != "tool_error"
    )

    quality_score = max(0, min(100, 100 - total_deduction))

    severity_breakdown = {
        "fatal": 0,
        "error": 0,
        "warning": 0,
        "refactor": 0,
        "convention": 0,
        "information": 0,
    }

    for issue in findings:
        severity = issue.get("severity", "").lower()

        if issue.get("type") != "tool_error" and severity in severity_breakdown:
            severity_breakdown[severity] += 1

    return {
        "success": True,
        "message": "Code analysis completed successfully.",
        "quality_score": quality_score,
        "severity_breakdown": severity_breakdown,
        "findings": findings,
        "metrics": metrics,
        "summary": {
            "total_issues": len(findings),
            "ruff_issues": sum(
                1 for issue in findings if issue["tool"] == "Ruff"
            ),
            "pylint_issues": sum(
                1 for issue in findings if issue["tool"] == "Pylint"
            ),
            "radon_issues": sum(
                1 for issue in findings if issue["tool"] == "Radon"
            ),
        },
    }