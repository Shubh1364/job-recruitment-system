import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form);
      navigate(location.state?.from?.pathname ?? "/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="narrow">
      <div className="auth-heading">
        <h1>Welcome back</h1>
        <p className="muted">Log in to apply for jobs or manage your postings.</p>
      </div>
      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required value={form.email} onChange={handleChange} />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required value={form.password} onChange={handleChange} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="btn btn-block" disabled={submitting}>
          {submitting ? "Logging in..." : "Log in"}
        </button>
        <p className="muted center">
          No account yet? <Link to="/register">Sign up</Link>
        </p>
      </form>
    </section>
  );
}
