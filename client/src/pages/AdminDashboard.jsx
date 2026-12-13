import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import StatusBadge from "../components/StatusBadge";

export default function AdminDashboard() {
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ q: "", category: "", priority: "", status: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
        const [issueResult, statsResult] = await Promise.all([
          api.get("/issues", { params }),
          api.get("/admin/stats"),
        ]);
        setIssues(issueResult.data.issues);
        setStats(statsResult.data.stats);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load admin dashboard");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [filters]);

  const updateFilter = (event) =>
    setFilters({ ...filters, [event.target.name]: event.target.value });

  return (
    <>
      <div className="page-header">
        <div><h1>Admin dashboard</h1><p>Review and resolve campus maintenance issues.</p></div>
      </div>
      {stats && (
        <div className="stats-grid">
          <div className="stat-card"><strong>{stats.total}</strong><span>Total issues</span></div>
          <div className="stat-card"><strong>{stats.open}</strong><span>Open</span></div>
          <div className="stat-card"><strong>{stats.inProgress}</strong><span>In progress</span></div>
          <div className="stat-card"><strong>{stats.resolved}</strong><span>Resolved</span></div>
          <div className="stat-card"><strong>{stats.students}</strong><span>Students</span></div>
        </div>
      )}
      <div className="toolbar">
        <input name="q" value={filters.q} onChange={updateFilter} placeholder="Search all issues..." />
        <select name="category" value={filters.category} onChange={updateFilter}>
          <option value="">All categories</option>
          {["Electrical", "Plumbing", "Internet", "Furniture", "Cleaning", "Other"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select name="priority" value={filters.priority} onChange={updateFilter}>
          <option value="">All priorities</option>
          {["Low", "Medium", "High"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select name="status" value={filters.status} onChange={updateFilter}>
          <option value="">All statuses</option>
          {["Open", "In Progress", "Resolved"].map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      {loading && <div className="state">Loading dashboard...</div>}
      {error && <div className="alert error">{error}</div>}
      {!loading && !error && issues.length === 0 && <div className="card state">No issues found.</div>}
      <div className="issue-list">
        {!loading && issues.map((issue) => (
          <Link className="issue-row" key={issue._id} to={`/admin/issues/${issue._id}`}>
            <div>
              <h3>{issue.title}</h3>
              <div className="issue-meta">
                <span>{issue.category}</span>
                <span>{issue.location}</span>
                <span>{issue.priority} priority</span>
                <span>{issue.reporter?.name}</span>
              </div>
            </div>
            <StatusBadge status={issue.status} />
          </Link>
        ))}
      </div>
    </>
  );
}
