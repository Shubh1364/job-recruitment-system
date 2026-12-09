import { useState } from "react";
import { Link } from "react-router-dom";
import { jobsApi } from "../api/endpoints.js";
import Avatar from "../components/Avatar.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Icon from "../components/Icon.jsx";
import Pagination from "../components/Pagination.jsx";
import { useApi } from "../hooks/useApi.js";
import { JOB_TYPES, labelFor } from "../utils/constants.js";
import { formatDate } from "../utils/format.js";

export default function RecruiterJobsPage() {
  const [page, setPage] = useState(0);
  const { data, loading, error, reload } = useApi(() => jobsApi.mine({ page }), [page]);
  const [actionError, setActionError] = useState("");

  const runAction = async (action) => {
    setActionError("");
    try {
      await action();
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const toggleActive = (job) =>
    runAction(() =>
      jobsApi.update(job.id, {
        title: job.title,
        description: job.description,
        company: job.company,
        location: job.location,
        jobType: job.jobType,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        active: !job.active,
      })
    );

  const remove = (job) => {
    if (!window.confirm(`Delete "${job.title}" and all of its applications?`)) return;
    runAction(() => jobsApi.remove(job.id));
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>My jobs</h1>
          <p className="muted">Manage your postings and review who applied.</p>
        </div>
        <Link className="btn" to="/recruiter/jobs/new">Post a job</Link>
      </div>

      {loading && <p className="status">Loading...</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {actionError && <p className="error" role="alert">{actionError}</p>}

      {data?.content.length === 0 && (
        <EmptyState icon="briefcase" title="You have not posted any jobs yet">
          <Link to="/recruiter/jobs/new">Post your first job</Link>
        </EmptyState>
      )}

      <div className="list">
        {data?.content.map((job) => (
          <article key={job.id} className="card job-card">
            <Avatar name={job.company} size="lg" />
            <div className="job-main">
              <h3><Link to={`/jobs/${job.id}`}>{job.title}</Link></h3>
              <p className="company">{job.company}</p>
              <ul className="chips">
                <li><Icon name="pin" /> {job.location}</li>
                <li><Icon name="briefcase" /> {labelFor(JOB_TYPES, job.jobType)}</li>
                <li><Icon name="calendar" /> {formatDate(job.createdAt)}</li>
                <li>
                  <span className={`badge ${job.active ? "badge-ok" : "badge-warn"}`}>
                    {job.active ? "Open" : "Closed"}
                  </span>
                </li>
              </ul>
            </div>
            <div className="job-side job-side-actions">
              <Link className="btn btn-sm" to={`/recruiter/jobs/${job.id}/applications`}>
                <Icon name="users" /> Applicants
              </Link>
              <div className="actions">
                <Link className="btn btn-secondary btn-sm" to={`/recruiter/jobs/${job.id}/edit`}>Edit</Link>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleActive(job)}>
                  {job.active ? "Close" : "Reopen"}
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(job)}>Delete</button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
    </section>
  );
}
