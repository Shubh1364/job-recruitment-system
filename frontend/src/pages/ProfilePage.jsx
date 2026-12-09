import { useState } from "react";
import { usersApi } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDate } from "../utils/format.js";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [fullName, setFullName] = useState(user.fullName);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      setUser(await usersApi.updateMe({ fullName }));
      setMessage("Profile updated.");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="narrow">
      <div className="auth-heading">
        <h1>My profile</h1>
        <p className="muted">Update how your name appears to recruiters and candidates.</p>
      </div>
      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Full name
          <input value={fullName} required maxLength={100} onChange={(event) => setFullName(event.target.value)} />
        </label>
        <p className="muted">
          {user.email} &middot; {user.role.toLowerCase()} &middot; member since {formatDate(user.createdAt)}
        </p>
        {message && <p className="success" role="status">{message}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="btn">Save</button>
      </form>
    </section>
  );
}
