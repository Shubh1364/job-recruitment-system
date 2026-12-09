import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { applicationsApi, jobsApi } from "../api/endpoints.js";
import Avatar from "../components/Avatar.jsx";
import Icon from "../components/Icon.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useApi } from "../hooks/useApi.js";
import { JOB_TYPES, ROLES, labelFor } from "../utils/constants.js";
import { formatDate, formatSalary } from "../utils/format.js";

function ApplyForm({ jobId }) {
  const [form, setForm] = useState({ coverLetter: "", resumeUrl: "" });
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await applicationsApi.apply(jobId, {
        coverLetter: form.coverLetter.trim() || null,
        resumeUrl: form.resumeUrl.trim() || null,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="card notice notice-ok" role="status">
        <Icon name="check" size={20} />
        <p>
          Application submitted. Track it under <Link to="/applications">My applications</Link>.
        </p>
      </div>
    );
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Apply for this job</h2>
      <label>
        Resume link (optional)
        <input name="resumeUrl" type="url" placeholder="https://drive.google.com/..." maxLength={500} value={form.resumeUrl} onChange={handleChange} />
      </label>
      <label>
        Cover letter (optional)
        <textarea name="coverLetter" rows={5} maxLength={3000} placeholder="Tell the recruiter why you are a great fit" value={form.coverLetter} onChange={handleChange} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit application"}
      </button>
    </form>
  );
}

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: job, loading, error } = useApi(() => jobsApi.get(id), [id]);
  const [actionError, setActionError] = useState("");

  const handleDelete = async () => {
    if (!window.confirm("Delete this job and all of its applications?")) return;
    try {
      await jobsApi.remove(job.id);
      navigate("/");
    } catch (err) {
      setActionError(err.message);
    }
  };

  if (loading) return <p className="status">Loading...</p>;
  if (error) return <p className="error" role="alert">{error}</p>;

  const isOwner = user?.role === ROLES.RECRUITER && user.id === job.postedById;

  return (
    <section>
      <Link to="/" className="back-link"><Icon name="arrowLeft" /> Back to jobs</Link>

      <div className="card detail-header">
        <Avatar name={job.company} size="xl" />
        <div>
          <h1>{job.title}</h1>
          <p className="company">{job.company}</p>
          <ul className="chips">
            <li><Icon name="pin" /> {job.location}</li>
            <li><Icon name="briefcase" /> {labelFor(JOB_TYPES, job.jobType)}</li>
            <li><Icon name="wallet" /> {formatSalary(job.salaryMin, job.salaryMax)}</li>
          </ul>
        </div>
        {!job.active && <span className="badge badge-warn">Closed</span>}
      </div>

      <div className="detail-grid">
        <div>
          <article className="card">
            <h2>About the role</h2>
            <p className="pre-line">{job.description}</p>
          </article>

          {job.active && user?.role === ROLES.CANDIDATE && <ApplyForm jobId={job.id} />}
          {job.active && !user && (
            <div className="card notice">
              <p>
                <Link to="/login" state={{ from: { pathname: `/jobs/${job.id}` } }}>Log in</Link> or{" "}
                <Link to="/register">sign up</Link> as a candidate to apply for this job.
              </p>
            </div>
          )}
        </div>

        <aside className="card side-card">
          <h2>Job overview</h2>
          <dl className="facts">
            <div><dt>Company</dt><dd>{job.company}</dd></div>
            <div><dt>Location</dt><dd>{job.location}</dd></div>
            <div><dt>Job type</dt><dd>{labelFor(JOB_TYPES, job.jobType)}</dd></div>
            <div><dt>Salary</dt><dd>{formatSalary(job.salaryMin, job.salaryMax)}</dd></div>
            <div><dt>Posted by</dt><dd>{job.postedByName}</dd></div>
            <div><dt>Posted on</dt><dd>{formatDate(job.createdAt)}</dd></div>
          </dl>

          {isOwner && (
            <div className="actions">
              <Link className="btn btn-secondary btn-sm" to={`/recruiter/jobs/${job.id}/edit`}>Edit</Link>
              <Link className="btn btn-secondary btn-sm" to={`/recruiter/jobs/${job.id}/applications`}>Applications</Link>
            </div>
          )}
          {user?.role === ROLES.ADMIN && (
            <div className="actions">
              <button type="button" className="btn btn-danger btn-sm" onClick={handleDelete}>Delete job</button>
            </div>
          )}
          {actionError && <p className="error" role="alert">{actionError}</p>}
        </aside>
      </div>
    </section>
  );
}
