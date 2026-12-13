import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import StatusBadge from "../components/StatusBadge";

export default function StudentDashboard() {
  const [issues, setIssues] = useState([]);
  const [filters, setFilters] = useState({ q: "", category: "", priority: "", status: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
        const { data } = await api.get("/issues", { params });
        setIssues(data.issues);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load issues");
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
        <div><h1>My issues</h1><p>Report and track campus maintenance problems.</p></div>
        <Link className="button primary" to="/student/new">Report issue</Link>
      </div>
      <div className="toolbar">
        <input name="q" value={filters.q} onChange={updateFilter} placeholder="Search issues..." />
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
      {loading && <div className="state">Loading issues...</div>}
      {error && <div className="alert error">{error}</div>}
      {!loading && !error && issues.length === 0 && <div className="card state">No issues found.</div>}
      <div className="issue-list">
        {!loading && issues.map((issue) => (
          <Link className="issue-row" key={issue._id} to={`/student/issues/${issue._id}`}>
            <div>
              <h3>{issue.title}</h3>
              <div className="issue-meta">
                <span>{issue.category}</span>
                <span>{issue.location}</span>
                <span>{issue.priority} priority</span>
              </div>
            </div>
            <StatusBadge status={issue.status} />
          </Link>
        ))}
      </div>
    </>
  );
}
