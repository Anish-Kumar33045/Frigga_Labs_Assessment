import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

export default function IssueDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get(`/issues/${id}`);
      setIssue(data.issue);
      setStatus(data.issue.status);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load issue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const removeIssue = async () => {
    if (!window.confirm("Delete this issue?")) return;
    try {
      await api.delete(`/issues/${id}`);
      navigate("/student");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete issue");
    }
  };

  const updateStatus = async (event) => {
    event.preventDefault();
    setUpdating(true);
    setError("");
    try {
      const { data } = await api.patch(`/issues/${id}/status`, { status });
      setIssue(data.issue);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update status");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="state">Loading issue...</div>;
  if (error && !issue) return <div className="alert error">{error}</div>;
  if (!issue) return <div className="card state">Issue not found.</div>;

  const isOwner = user?.role === "STUDENT";

  return (
    <>
      <div className="page-header">
        <h1>{issue.title}</h1>
        <StatusBadge status={issue.status} />
      </div>
      {error && <div className="alert error">{error}</div>}
      <div className="detail-grid">
        <section className="card">
          <h2>Description</h2>
          <p>{issue.description}</p>
          {isOwner && issue.status !== "Resolved" && (
            <div className="detail-actions">
              <Link className="button secondary" to={`/student/issues/${issue._id}/edit`}>Edit</Link>
              <button className="button danger" type="button" onClick={removeIssue}>Delete</button>
            </div>
          )}
        </section>
        <aside className="card">
          <p><strong>Category:</strong> {issue.category}</p>
          <p><strong>Location:</strong> {issue.location}</p>
          <p><strong>Priority:</strong> {issue.priority}</p>
          <p><strong>Reporter:</strong> {issue.reporter?.name}</p>
          {user?.role === "ADMIN" && <p><strong>Reporter email:</strong> {issue.reporter?.email}</p>}
          <p><strong>Reported:</strong> {new Date(issue.createdAt).toLocaleDateString()}</p>
          {user?.role === "ADMIN" && (
            <form className="status-control" onSubmit={updateStatus}>
              <label>Status
                <select value={status} onChange={(event) => setStatus(event.target.value)}>
                  {["Open", "In Progress", "Resolved"].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <button className="button primary" type="submit" disabled={updating}>{updating ? "Saving..." : "Update"}</button>
            </form>
          )}
        </aside>
      </div>
    </>
  );
}
