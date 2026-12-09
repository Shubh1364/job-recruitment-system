import { Link } from "react-router-dom";
import { JOB_TYPES, labelFor } from "../utils/constants.js";
import { formatSalary, timeAgo } from "../utils/format.js";
import Avatar from "./Avatar.jsx";
import Icon from "./Icon.jsx";

export default function JobCard({ job }) {
  return (
    <article className="card job-card">
      <Avatar name={job.company} size="lg" />

      <div className="job-main">
        <h3>
          <Link to={`/jobs/${job.id}`}>{job.title}</Link>
        </h3>
        <p className="company">{job.company}</p>
        <ul className="chips">
          <li><Icon name="pin" /> {job.location}</li>
          <li><Icon name="briefcase" /> {labelFor(JOB_TYPES, job.jobType)}</li>
          <li><Icon name="wallet" /> {formatSalary(job.salaryMin, job.salaryMax)}</li>
        </ul>
      </div>

      <div className="job-side">
        <span className="muted small">Posted {timeAgo(job.createdAt)}</span>
        <Link className="btn btn-secondary btn-sm" to={`/jobs/${job.id}`}>
          View details <Icon name="arrowRight" />
        </Link>
      </div>
    </article>
  );
}
