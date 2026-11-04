import {
    Code2,
    AlertTriangle,
    ShieldCheck,
    Gauge,
    ArrowRight,
    FileCode2,
    SectionIcon,
} from "lucide-react";

import MetricCard from "../components/MetricCard";
import IssueTable from "../components/IssueTable";

function Dashboard({ onNavigate, history = [] }) {
    const latestAnalysis = history[0]?.result;
    const latestMetrics = latestAnalysis?.metrics || {};

    const filesAnalyzed = history.length;

    const issuesDetected =
        latestAnalysis?.summary?.total_issues ??
        latestAnalysis?.findings?.length ??
        history[0]?.issueCount ??
        0;

    const averageComplexity =
        latestMetrics.average_complexity ?? "-";

    const qualityScore = latestAnalysis?.quality_score ?? "-";

    const recentFindings = latestAnalysis?.findings || [];

    return (
        <div className="dashboard-page">
            <section className="welcome-section">
                <div>
                    <div className="eyebrow">
                        <span className="status-dot" />
                        CODE INTELLIGENCE WORKSPACE
                    </div>

                    <h2>Understand your code. Improve your quality.</h2>

                    <p>
                        Analyze Python source code, discover potential issues, and understand code complexity in one workspace.
                    </p>
                </div>

                <button 
                    type="button"
                    className="primary-button"
                    onClick={() => onNavigate("analyze")}
                >
                    <Code2 size={18} />
                    Analyze Code
                    <ArrowRight size={17} />
                </button>
            </section>

            <section className="metrics-grid">
                <MetricCard
                    title="Files Analyzed"
                    value={filesAnalyzed}
                    description="Total analyses saved in history"
                    icon={FileCode2}
                />

                <MetricCard
                    title="Issues Detected"
                    value={issuesDetected}
                    description="Findings from the latest analysis"
                    icon={ShieldCheck}
                />

                <MetricCard
                    title="Complexity"
                    value={averageComplexity}
                    description="Average cyclomatic complexity"
                    icon={Gauge}
                />

                <MetricCard
                    title="Code Quality"
                    value={qualityScore === "-" ? "-" : `${qualityScore}/100`}
                    description="Score based on detected issues"
                    icon={ShieldCheck}
                />
            </section>

            <section className="dashboard-content-grid">
                <div className="dashboard-panel recent-panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Recent Findings</h3>
                            <p>
                                {latestAnalysis
                                    ? "Issues detected in your latest analysis"
                                    : "Run an analysis to see your findings here"}
                            </p>
                        </div>
                    </div>

                    {latestAnalysis ? (
                        recentFindings.length > 0 ? (
                            <IssueTable findings={recentFindings} />
                        ) : (
                            <p className="empty-state">
                                No issues found in the latest analysis. Great work!
                            </p>
                        )
                    ) : (
                        <p className="empty-state">
                            Your analysis findings will appear here.
                        </p>
                    )}
                </div>

                <div className="dashboard-panel quick-panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Quick Actions</h3>
                            <p>Continue with your workflow</p>
                        </div>
                    </div>

                    <button 
                        type="button"
                        className="quick-action"
                        onClick={() => onNavigate("analyze")}
                    >
                        <div className="quick-action-icon">
                            <Code2 size={20} />
                        </div>

                        <div>
                            <strong>Analyze Python Code</strong>
                            <span>Run static analysis on a code snippet</span>
                        </div>

                        <ArrowRight size={17} />
                    </button>

                    <button
                        type="button"
                        className="quick-action"
                        onClick={() => onNavigate("history")}
                    >
                        <div className="quick-action-icon">
                            <FileCode2 size={20} />
                        </div>

                        <div>
                            <strong>Analysis History</strong>
                            <span>Review your saved analysis results</span>
                        </div>

                        <ArrowRight size={17} />
                    </button>

                    <div className="engine-information">
                        <div className="engine-information-icon">
                            <ShieldCheck size={20} />
                        </div>

                        <div>
                            <strong>Multi-tool analysis</strong>
                            <p>Ruff - Pylint - Radon</p>
                        </div>
                    </div>
                </div>
            </section>

            <footer className="dashboard-footer">
                <span>CodePulse - Intelligent Code Quality Analyzer</span>
                <span>Python analysis workspace </span>
            </footer>
        </div>
    );
}

export default Dashboard;