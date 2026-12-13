import { useState } from "react";

const categories = ["Electrical", "Plumbing", "Internet", "Furniture", "Cleaning", "Other"];
const priorities = ["Low", "Medium", "High"];

export default function IssueForm({ initialValue, onSubmit, submitLabel = "Submit" }) {
  const [form, setForm] = useState(initialValue || {
    title: "",
    description: "",
    category: "Electrical",
    location: "",
    priority: "Medium",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save issue");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      {error && <div className="alert error">{error}</div>}
      <label>Title<input name="title" value={form.title} onChange={update} minLength="3" maxLength="100" required /></label>
      <label>Description<textarea name="description" value={form.description} onChange={update} minLength="10" maxLength="2000" required /></label>
      <div className="form-grid">
        <label>Category<select name="category" value={form.category} onChange={update}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Priority<select name="priority" value={form.priority} onChange={update}>{priorities.map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>
      <label>Location<input name="location" value={form.location} onChange={update} minLength="2" maxLength="150" required /></label>
      <button className="button primary" type="submit" disabled={saving}>{saving ? "Saving..." : submitLabel}</button>
    </form>
  );
}
