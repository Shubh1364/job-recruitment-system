import { Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer.jsx";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminUsersPage from "./pages/AdminUsersPage.jsx";
import JobApplicationsPage from "./pages/JobApplicationsPage.jsx";
import JobDetailPage from "./pages/JobDetailPage.jsx";
import JobFormPage from "./pages/JobFormPage.jsx";
import JobsPage from "./pages/JobsPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MyApplicationsPage from "./pages/MyApplicationsPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import RecruiterJobsPage from "./pages/RecruiterJobsPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import { ROLES } from "./utils/constants.js";

export default function App() {
  // The home page draws its own full-width hero, so it manages its own container.
  const isHome = useLocation().pathname === "/";

  return (
    <div className="app-shell">
      <Navbar />
      <main className={isHome ? "" : "container"}>
        <Routes>
          <Route path="/" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

          <Route
            path="/applications"
            element={<ProtectedRoute roles={[ROLES.CANDIDATE]}><MyApplicationsPage /></ProtectedRoute>}
          />

          <Route
            path="/recruiter/jobs"
            element={<ProtectedRoute roles={[ROLES.RECRUITER]}><RecruiterJobsPage /></ProtectedRoute>}
          />
          <Route
            path="/recruiter/jobs/new"
            element={<ProtectedRoute roles={[ROLES.RECRUITER]}><JobFormPage /></ProtectedRoute>}
          />
          <Route
            path="/recruiter/jobs/:id/edit"
            element={<ProtectedRoute roles={[ROLES.RECRUITER]}><JobFormPage /></ProtectedRoute>}
          />
          <Route
            path="/recruiter/jobs/:id/applications"
            element={<ProtectedRoute roles={[ROLES.RECRUITER]}><JobApplicationsPage /></ProtectedRoute>}
          />

          <Route
            path="/admin/users"
            element={<ProtectedRoute roles={[ROLES.ADMIN]}><AdminUsersPage /></ProtectedRoute>}
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
