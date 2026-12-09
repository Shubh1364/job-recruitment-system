import { useState } from "react";
import { jobsApi } from "../api/endpoints.js";
import EmptyState from "../components/EmptyState.jsx";
import Icon from "../components/Icon.jsx";
import JobCard from "../components/JobCard.jsx";
import Pagination from "../components/Pagination.jsx";
import { useApi } from "../hooks/useApi.js";
import { JOB_TYPES } from "../utils/constants.js";

const EMPTY_FILTERS = { keyword: "", location: "", jobType: "", minSalary: "" };

export default function JobsPage() {
  const [form, setForm] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(0);

  const { data, loading, error } = useApi(() => jobsApi.search({ ...filters, page }), [filters, page]);

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = (event) => {
    event.preventDefault();
    setPage(0);
    setFilters(form);
  };

  const handleReset = () => {
    setForm(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setPage(0);
  };

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <h1>Find a job you will love</h1>
          <p>Browse open roles, filter by location, type and salary, and apply in a minute.</p>
        </div>
      </section>

      <div className="container container-pull">
        <form className="card filters" onSubmit={handleSubmit}>
          <label className="input-icon">
            <span className="sr-only">Keyword</span>
            <Icon name="search" size={18} />
            <input name="keyword" placeholder="Title or keyword" value={form.keyword} onChange={handleChange} />
          </label>
          <label className="input-icon">
            <span className="sr-only">Location</span>
            <Icon name="pin" size={18} />
            <input name="location" placeholder="City or location" value={form.location} onChange={handleChange} />
          </label>
          <label>
            <span className="sr-only">Job type</span>
            <select name="jobType" value={form.jobType} onChange={handleChange}>
              <option value="">All job types</option>
              {JOB_TYPES.map((type) => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </label>
          <label className="input-icon">
            <span className="sr-only">Minimum salary per year</span>
            <Icon name="wallet" size={18} />
            <input name="minSalary" type="number" min="0" placeholder="Min. salary" value={form.minSalary} onChange={handleChange} />
          </label>
          <div className="filter-actions">
            <button type="submit" className="btn">Search</button>
            <button type="button" className="btn btn-secondary" onClick={handleReset}>Reset</button>
          </div>
        </form>

        {loading && <p className="status">Loading jobs...</p>}
        {error && <p className="error" role="alert">{error}</p>}

        {data && (
          <>
            <p className="results-count">
              <strong>{data.totalElements}</strong> job{data.totalElements === 1 ? "" : "s"} found
            </p>

            {data.content.length === 0 ? (
              <EmptyState icon="search" title="No jobs match your search">
                Try different keywords or clear the filters.
              </EmptyState>
            ) : (
              <div className="list">
                {data.content.map((job) => <JobCard key={job.id} job={job} />)}
              </div>
            )}

            <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
          </>
        )}
      </div>
    </>
  );
}
