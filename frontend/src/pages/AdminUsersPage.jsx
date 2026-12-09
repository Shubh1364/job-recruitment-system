import { useState } from "react";
import { adminApi } from "../api/endpoints.js";
import Avatar from "../components/Avatar.jsx";
import Pagination from "../components/Pagination.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useApi } from "../hooks/useApi.js";
import { ROLES } from "../utils/constants.js";
import { formatDate } from "../utils/format.js";

const EMPTY_USER = { fullName: "", email: "", password: "", role: ROLES.CANDIDATE };

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [page, setPage] = useState(0);
  const [form, setForm] = useState(EMPTY_USER);
  const [showForm, setShowForm] = useState(false);
  const [actionError, setActionError] = useState("");

  const { data, loading, error, reload } = useApi(() => adminApi.listUsers({ page }), [page]);

  const runAction = async (action) => {
    setActionError("");
    try {
      await action();
      reload();
      return true;
    } catch (err) {
      setActionError(err.message);
      return false;
    }
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    const created = await runAction(() => adminApi.createUser(form));
    if (created) {
      setForm(EMPTY_USER);
      setShowForm(false);
    }
  };

  const update = (user, changes) =>
    runAction(() =>
      adminApi.updateUser(user.id, {
        fullName: user.fullName,
        role: user.role,
        enabled: user.enabled,
        ...changes,
      })
    );

  const remove = (user) => {
    if (!window.confirm(`Delete ${user.email}? Their jobs and applications will be deleted too.`)) return;
    runAction(() => adminApi.deleteUser(user.id));
  };

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p className="muted">Create accounts, change roles and disable or remove users.</p>
        </div>
        <button type="button" className="btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "Add user"}
        </button>
      </div>

      {showForm && (
        <form className="card form" onSubmit={handleCreate}>
          <div className="row">
            <label>
              Full name
              <input name="fullName" required maxLength={100} value={form.fullName} onChange={handleChange} />
            </label>
            <label>
              Email
              <input name="email" type="email" required value={form.email} onChange={handleChange} />
            </label>
          </div>
          <div className="row">
            <label>
              Password (min. 8 characters)
              <input name="password" type="password" required minLength={8} maxLength={72} value={form.password} onChange={handleChange} />
            </label>
            <label>
              Role
              <select name="role" value={form.role} onChange={handleChange}>
                {Object.values(ROLES).map((role) => (
                  <option key={role} value={role}>{role.toLowerCase()}</option>
                ))}
              </select>
            </label>
          </div>
          <button type="submit" className="btn">Create user</button>
        </form>
      )}

      {loading && <p className="status">Loading...</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {actionError && <p className="error" role="alert">{actionError}</p>}

      {data && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.content.map((user) => {
                const isSelf = user.id === currentUser.id;
                return (
                  <tr key={user.id}>
                    <td><span className="user-cell"><Avatar name={user.fullName} size="sm" />{user.fullName}</span></td>
                    <td>{user.email}</td>
                    <td>
                      <select
                        value={user.role}
                        disabled={isSelf}
                        onChange={(event) => update(user, { role: event.target.value })}
                        aria-label={`Role for ${user.email}`}
                      >
                        {Object.values(ROLES).map((role) => (
                          <option key={role} value={role}>{role.toLowerCase()}</option>
                        ))}
                      </select>
                    </td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td>
                      <span className={`badge ${user.enabled ? "badge-ok" : "badge-warn"}`}>
                        {user.enabled ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td>
                      <div className="actions row-actions">
                      <button type="button" className="btn btn-secondary btn-sm" disabled={isSelf} onClick={() => update(user, { enabled: !user.enabled })}>
                        {user.enabled ? "Disable" : "Enable"}
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" disabled={isSelf} onClick={() => remove(user)}>
                        Delete
                      </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
    </section>
  );
}
