import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import IssueForm from "../components/IssueForm";

export default function IssueFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    api
      .get(`/issues/${id}`)
      .then(({ data }) => setIssue(data.issue))
      .catch((err) => setError(err.response?.data?.message || "Unable to load issue"))
      .finally(() => setLoading(false));
  }, [id]);

  const submit = async (values) => {
    if (id) {
      await api.patch(`/issues/${id}`, values);
      navigate(`/student/issues/${id}`);
    } else {
      const { data } = await api.post("/issues", values);
      navigate(`/student/issues/${data.issue._id}`);
    }
  };

  if (loading) return <div className="state">Loading issue...</div>;
  if (error) return <div className="alert error">{error}</div>;

  return (
    <div className="card" style={{ maxWidth: 720, margin: "0 auto" }}>
      <div className="page-header">
        <h1>{id ? "Edit issue" : "Report an issue"}</h1>
      </div>
      <IssueForm initialValue={issue} onSubmit={submit} submitLabel={id ? "Save changes" : "Submit report"} />
    </div>
  );
}
