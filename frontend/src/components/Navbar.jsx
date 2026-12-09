import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ROLES } from "../utils/constants.js";
import Avatar from "./Avatar.jsx";
import Icon from "./Icon.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          <span className="brand-logo">
            <Icon name="briefcase" size={18} />
          </span>
          JobPortal
        </NavLink>

        <nav className="nav-links" aria-label="Main">
          <NavLink to="/" end>Jobs</NavLink>
          {user?.role === ROLES.CANDIDATE && <NavLink to="/applications">My applications</NavLink>}
          {user?.role === ROLES.RECRUITER && (
            <>
              <NavLink to="/recruiter/jobs" end>My jobs</NavLink>
              <NavLink to="/recruiter/jobs/new">Post a job</NavLink>
            </>
          )}
          {user?.role === ROLES.ADMIN && <NavLink to="/admin/users">Users</NavLink>}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <NavLink to="/profile" className="nav-user">
                <Avatar name={user.fullName} size="sm" />
                <span className="nav-user-name">{user.fullName}</span>
                <span className="badge">{user.role.toLowerCase()}</span>
              </NavLink>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="nav-plain">Log in</NavLink>
              <NavLink to="/register" className="btn btn-sm">Sign up</NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
