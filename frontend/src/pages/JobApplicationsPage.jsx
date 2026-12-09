import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { applicationsApi, jobsApi } from "../api/endpoints.js";
import Avatar from "../components/Avatar.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Icon from "../components/Icon.jsx";
import { useApi } from "../hooks/useApi.js";
import { APPLICATION_STATUSES } from "../utils/constants.js";
import { formatDate } from "../utils/format.js";

export default function JobApplicationsPage() {
  const { id } = useParams();
  const [status, setStatus] = useState("");
  const [actionError, setActionError] = useState("");

  const { data: job } = useApi(() => jobsApi.get(id), [id]);
  const { data: applications, loading, error, reload } = useApi(() => applicationsApi.forJob(id, status), [id, status]);

  const handleStatusChange = async (applicationId, newStatus) => {
    setActionError("");
    try {
      await applicationsApi.updateStatus(applicationId, newStatus);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <section>
      <Link to="/recruiter/jobs" className="back-link"><Icon name="arrowLeft" /> Back to my jobs</Link>

      <div className="page-header">
        <div>
          <h1>Applicants</h1>
          {job && <p className="muted">{job.title} &middot; {job.company}</p>}
        </div>
        <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {loading && <p className="status">Loading...</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {actionError && <p className="error" role="alert">{actionError}</p>}
      {applications?.length === 0 && (
        <EmptyState icon="users" title="No applications found">
          Applications will show up here as candidates apply.
        </EmptyState>
      )}

      <div className="list">
        {applications?.map((application) => (
          <article key={application.id} className="card applicant">
            <div className="applicant-head">
              <Avatar name={application.candidateName} size="lg" />
              <div className="job-main">
                <h3>{application.candidateName}</h3>
                <p className="muted">
                  <a href={`mailto:${application.candidateEmail}`}>{application.candidateEmail}</a>
                  {" "}&middot; applied {formatDate(application.appliedAt)}
                </p>
              </div>
              <select
                className={`status-select status-${application.status.toLowerCase()}`}
                value={application.status}
                onChange={(event) => handleStatusChange(application.id, event.target.value)}
                aria-label={`Status for ${application.candidateName}`}
              >
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            {application.coverLetter && <p className="pre-line applicant-letter">{application.coverLetter}</p>}
            {application.resumeUrl && (
              <p>
                <a href={application.resumeUrl} target="_blank" rel="noopener noreferrer">View resume &rarr;</a>
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
