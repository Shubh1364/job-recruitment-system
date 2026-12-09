import { useState } from "react";
import { Link } from "react-router-dom";
import { applicationsApi } from "../api/endpoints.js";
import Avatar from "../components/Avatar.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useApi } from "../hooks/useApi.js";
import { APPLICATION_STATUSES, labelFor } from "../utils/constants.js";
import { formatDate } from "../utils/format.js";

export default function MyApplicationsPage() {
  const { data: applications, loading, error, reload } = useApi(() => applicationsApi.mine());
  const [actionError, setActionError] = useState("");

  const handleWithdraw = async (id) => {
    if (!window.confirm("Withdraw this application?")) return;
    setActionError("");
    try {
      await applicationsApi.withdraw(id);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>My applications</h1>
          <p className="muted">Keep track of every job you have applied to.</p>
        </div>
      </div>

      {loading && <p className="status">Loading...</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {actionError && <p className="error" role="alert">{actionError}</p>}

      {applications?.length === 0 && (
        <EmptyState icon="inbox" title="No applications yet">
          Find something interesting and apply. <Link to="/">Browse jobs</Link>
        </EmptyState>
      )}

      <div className="list">
        {applications?.map((application) => (
          <article key={application.id} className="card job-card">
            <Avatar name={application.company} size="lg" />
            <div className="job-main">
              <h3><Link to={`/jobs/${application.jobId}`}>{application.jobTitle}</Link></h3>
              <p className="company">{application.company}</p>
              <p className="muted small">Applied on {formatDate(application.appliedAt)}</p>
            </div>
            <div className="job-side">
              <span className={`badge status-${application.status.toLowerCase()}`}>
                {labelFor(APPLICATION_STATUSES, application.status)}
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleWithdraw(application.id)}>
                Withdraw
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
