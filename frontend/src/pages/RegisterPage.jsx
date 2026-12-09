import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ROLES } from "../utils/constants.js";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", role: ROLES.CANDIDATE });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await register(form);
      navigate(user.role === ROLES.RECRUITER ? "/recruiter/jobs" : "/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="narrow">
      <div className="auth-heading">
        <h1>Create your account</h1>
        <p className="muted">Join as a candidate to apply, or as a recruiter to hire.</p>
      </div>
      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Full name
          <input name="fullName" autoComplete="name" required maxLength={100} value={form.fullName} onChange={handleChange} />
        </label>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required value={form.email} onChange={handleChange} />
        </label>
        <label>
          Password (min. 8 characters)
          <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={form.password} onChange={handleChange} />
        </label>
        <label>
          I am a
          <select name="role" value={form.role} onChange={handleChange}>
            <option value={ROLES.CANDIDATE}>Candidate looking for jobs</option>
            <option value={ROLES.RECRUITER}>Recruiter posting jobs</option>
          </select>
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="btn btn-block" disabled={submitting}>
          {submitting ? "Creating account..." : "Sign up"}
        </button>
        <p className="muted center">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </form>
    </section>
  );
}
