import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { jobsApi } from "../api/endpoints.js";
import { useApi } from "../hooks/useApi.js";
import { JOB_TYPES } from "../utils/constants.js";
import { toNumberOrNull } from "../utils/format.js";

const toFormState = (job) => ({
  title: job?.title ?? "",
  company: job?.company ?? "",
  location: job?.location ?? "",
  jobType: job?.jobType ?? "FULL_TIME",
  salaryMin: job?.salaryMin ?? "",
  salaryMax: job?.salaryMax ?? "",
  description: job?.description ?? "",
});

function JobForm({ job }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => toFormState(job));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const payload = {
      ...form,
      salaryMin: toNumberOrNull(form.salaryMin),
      salaryMax: toNumberOrNull(form.salaryMax),
    };
    try {
      if (job) {
        await jobsApi.update(job.id, { ...payload, active: job.active });
      } else {
        await jobsApi.create(payload);
      }
      navigate("/recruiter/jobs");
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <section className="narrow">
      <h1>{job ? "Edit job" : "Post a job"}</h1>
      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Job title
          <input name="title" required maxLength={150} value={form.title} onChange={handleChange} />
        </label>
        <label>
          Company
          <input name="company" required maxLength={120} value={form.company} onChange={handleChange} />
        </label>
        <label>
          Location
          <input name="location" required maxLength={120} value={form.location} onChange={handleChange} />
        </label>
        <label>
          Job type
          <select name="jobType" value={form.jobType} onChange={handleChange}>
            {JOB_TYPES.map((type) => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </label>
        <div className="row">
          <label>
            Min. salary / year (optional)
            <input name="salaryMin" type="number" min="0" value={form.salaryMin} onChange={handleChange} />
          </label>
          <label>
            Max. salary / year (optional)
            <input name="salaryMax" type="number" min="0" value={form.salaryMax} onChange={handleChange} />
          </label>
        </div>
        <label>
          Description
          <textarea name="description" rows={8} required maxLength={5000} value={form.description} onChange={handleChange} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button type="submit" className="btn" disabled={submitting}>
            {submitting ? "Saving..." : job ? "Save changes" : "Publish job"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </section>
  );
}

export default function JobFormPage() {
  const { id } = useParams();
  const { data: job, loading, error } = useApi(() => (id ? jobsApi.get(id) : Promise.resolve(null)), [id]);

  if (loading) return <p className="status">Loading...</p>;
  if (error) return <p className="error" role="alert">{error}</p>;

  // "key" resets the form state when switching between "new" and "edit".
  return <JobForm key={id ?? "new"} job={job} />;
}
