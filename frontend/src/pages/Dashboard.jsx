import {
    Code2,
    AlertTriangle,
    ShieldCheck,
    Gauge,
    ArrowRight,
    FileCode2,
    SectionIcon,
} from "lucide-react";

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    LineChart,
    Line,
} from "recharts";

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

    const scoreNumber =
        qualityScore === "-" ? null : Math.min(100, Math.max(0, Number(qualityScore)));

    const qualityCategory =
        scoreNumber === null
            ? "Not Available"
            : scoreNumber >= 90
                ? "Excellent"
                : scoreNumber >= 75
                    ? "Good"
                    : scoreNumber >=60
                        ? "Average"
                        : "Needs Improvement";
                        
    const scoreColor =
        scoreNumber === null
            ? "#64748b"
            : scoreNumber >= 90
                ? "#22c55e"
                : scoreNumber >= 75
                    ? "#3b82f6"
                    : scoreNumber >= 60
                        ? "#f59e0b"
                        : "#ef4444";

    const severityBreakdown = latestAnalysis?.severity_breakdown || {
        fatal: 0,
        error: 0,
        warning: 0,
        refactor: 0,
        convention: 0,
        information: 0,
    };

    const recentFindings = latestAnalysis?.findings || [];

    const issueDistribution = [
        {
            name: "Ruff",
            value: latestAnalysis?.summary?.ruff_issues || 0,
            color: "#3b82f6",
        },
        {
            name: "Pylint",
            value: latestAnalysis?.summary?.pylint_issues || 0,
            color: "#8b5cf6",
        },
        {
            name: "Radon",
            value: latestAnalysis?.summary?.radon_issues || 0,
            color: "#22c55e",
        },
    ].filter((item) => item.value > 0);

    const complexityData = [
        {
            name: "Average Complexity",
            value: latestAnalysis?.metrics?.average_complexity ?? 0,
        },
        {
            name: "Maximum Complexity",
            value: latestAnalysis?.metrics?.maximum_complexity ?? 0,
        },
    ];

    const maintainabilityIndex = 
        latestAnalysis?.metrics?.maintainability_index ?? null;

    const qualityTrendData = [...history]
        .reverse()
        .slice(-10)
        .map((item, index) => ({
            name: `Analysis ${index + 1}`,
            score: item.result?.quality_score ?? null,
        }));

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

            <section className="dashboard-panel quality-score-panel">
                <div className="panel-heading">
                    <div>
                        <h3>Code Quality Overview</h3>
                        <p>Your latest analysis quality assessment</p>
                    </div>
                </div>

                <div className="quality-score-content">
                    <div
                        className="score-circle"
                        style={{
                            "--score": scoreNumber ?? 0,
                            "--score-color": scoreColor,
                        }}
                    >
                        <div className="score-circle-inner">
                            <strong>
                                {scoreNumber === null ? "--" : scoreNumber}
                            </strong>
                            <span>out of 100</span>
                        </div>
                    </div>

                    <div className="score-details">
                        <span
                            className="score-category"
                            style={{ color: scoreColor }}
                        >
                            {qualityCategory}
                        </span>

                        <h4>
                            {scoreNumber === null
                                ? "No score available yet"
                                : scoreNumber >= 90
                                    ? "Excellent code quality!"
                                    : scoreNumber >=75
                                        ? "Good code quality"
                                        : scoreNumber >= 60
                                            ? "Room for improvement"
                                            : "Your code needs improvement"}
                        </h4>

                        <p>
                            {scoreNumber === null
                                ? "Analyze Python code to generate your quality score."
                                : "Your score is calculated using findings from Ruff, Pylint, and Radon."}
                        </p>
                    </div>
                </div>
            </section>

            <section className="dashboard-panel severity-panel">
                <div className="panel-heading">
                    <div>
                        <h3>Issue Severity Breakdown</h3>
                        <p>Distribution of findings from your latest analysis</p>
                    </div>
                </div>

                <div className="severity-grid">
                    {[
                        { label: "Fatal", key: "fatal", color: "#ef4444" },
                        { label: "Error", key: "error", color: "#f97316" },
                        { label: "Warning", key: "warning", color: "#f59e0b" },
                        { label: "Refactor", key: "refactor", color: "#3b82f6" },
                        { label: "Convention", key: "convention", color: "#8b5cf6" },
                        { label: "Information", key: "information", color: "#06b6d4" },
                    ].map((item) => (
                        <div className="severity-card" key={item.key}>
                            <div className="severity-card-heading">
                                <span
                                    className="severity-dot"
                                    style={{ backgroundColor: item.color }}
                                />
                                <span>{item.label}</span>
                            </div>

                            <strong>{severityBreakdown[item.key]}</strong>
                        </div>
                    ))}
                </div>
            </section>

            <section className="dashboard-panel issue-distribution-panel">
                <div className="panel-heading">
                    <div>
                        <h3>Issue Distribution by Tool</h3>
                        <p>Issues detected by static analysis tools</p>
                    </div>
                </div>

                {issueDistribution.length> 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={issueDistribution}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={65}
                                outerRadius={100}
                                paddingAngle={4}
                                stroke="none"
                            >
                                {issueDistribution.map((item) => (
                                    <Cell
                                        key={item.name}
                                        fill={item.color}
                                    />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                ) : (
                    <p className="chart-empty">
                        No issues available to display.
                    </p>
                )}
            </section>

            <section className="dashboard-panel complexity-panel">
                <div className="panel-heading">
                    <div>
                        <h3>Code Complexity Analysis</h3>
                        <p>Cyclomatic complexity metrics from Radon</p>
                    </div>
                </div>

                {latestAnalysis?.metrics ? (
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart
                            data={complexityData}
                            margin={{ top: 20, right: 25, left: 0, bottom: 10 }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#334155"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="name"
                                stroke="#8998ae"
                                fontSize={12}
                            />
                            <YAxis
                                stroke="#8998ae"
                                fontSize={12}
                            />
                            <Tooltip
                                cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                            />
                            <Bar
                                dataKey="value"
                                name="Complexity"
                                fill="#3b82f6"
                                radius={[6, 6, 0, 0]}
                                barSize={55}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                ): (
                    <p className="chart-empty">
                        No complexity metrics available.
                    </p>
                )}
            </section>

            <section className="dashboard-panel maintainability-panel">
                <div className="panel-heading">
                    <div>
                        <h3>Maintainability Index</h3>
                        <p>Code maintainability assessment from Radon</p>
                    </div>
                </div>

                {maintainabilityIndex !== null ? (
                    <div className="maintainability-content">
                        <div className="maintainability-value">
                            <strong>{Number(maintainabilityIndex).toFixed(2)}</strong>
                            <span>/ 100</span>
                        </div>

                        <div className="maintainability-track">
                            <div
                                className="maintainability-fill"
                                style={{
                                    width: `${Math.max(0, Math.min(100, maintainabilityIndex))}%`,
                                    backgroundColor:
                                        maintainabilityIndex > 19
                                            ? "#22c55e"
                                            : maintainabilityIndex > 9
                                            ? "#f59e0b"
                                            : "#ef4444",  
                                }}
                            />
                        </div>

                        <p className="maintainability-status">
                            {maintainabilityIndex > 19
                                ? "High Maintainability"
                                : maintainabilityIndex > 9
                                ? "Moderate Maintainability"
                                : "Low Maintainability"}
                        </p>
                    </div>
                ) : (
                    <p className="chart-empty">
                        No maintainability metrics available.
                    </p>
                )}
            </section>

            <section className="dashboard-panel quality-trend-panel">
                <div className="panel-heading">
                    <div>
                        <h3>Quality Score Trend</h3>
                        <p>Compare quality scores across recent analyses</p>
                    </div>
                </div>

                {qualityTrendData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart
                            data={qualityTrendData}
                            margin={{ top: 20, right: 25, left: 0, bottom: 10 }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#334155"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="name"
                                stroke="#8998ae"
                                fontSize={12}
                            />
                            <YAxis
                                domain={[0, 100]}
                                stroke="#8998ae"
                                fontSize={12}
                            />
                            <Tooltip />
                            <Line
                                type="monotone"
                                dataKey="score"
                                name="Quality Score"
                                stroke="#3b82f6"
                                strokeWidth={3}
                                dot={{ r: 5 }}
                                activeDot={{ r: 8 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                ) : (
                    <p className="chart-empty">
                        No historical analysis data available.
                    </p>
                )}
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