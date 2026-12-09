# Job & Recruitment Management System

A full-stack recruitment platform where **candidates** search and apply for jobs, **recruiters** post jobs and manage applicants, and **administrators** manage users.

**Tech stack:** React 18 (Vite) · Java 17 · Spring Boot 3 · Spring Security (JWT) · Spring Data JPA · MySQL 8 · REST APIs

## Screenshots

> Rendered with sample data. Roles see different navigation and pages.

**Browse and search jobs (public)**

![Job search](docs/screenshots/01-jobs.png)

**Job details and application form (candidate)**

![Job details](docs/screenshots/02-job-detail.png)

| My applications (candidate) | Applicant pipeline (recruiter) |
|---|---|
| ![My applications](docs/screenshots/03-my-applications.png) | ![Applicants](docs/screenshots/05-applicants.png) |

| Recruiter dashboard | Admin user management |
|---|---|
| ![Recruiter jobs](docs/screenshots/04-recruiter-jobs.png) | ![Admin users](docs/screenshots/06-admin-users.png) |

| Login | Responsive (mobile) |
|---|---|
| ![Login](docs/screenshots/07-login.png) | <img src="docs/screenshots/08-mobile.png" width="260" alt="Mobile layout"> |

## Features

| Area | What it does |
|------|--------------|
| Authentication | Register and log in with email and password; stateless JWT sessions; BCrypt password hashing |
| Role-based access | Three roles (`CANDIDATE`, `RECRUITER`, `ADMIN`) enforced on the API and in the UI |
| Job posting | Recruiters create, edit, close/reopen and delete their own jobs |
| Job search and filtering | Public search by keyword, location, job type and minimum salary, with pagination |
| Application management | Candidates apply once per job, track status and withdraw; recruiters review applicants and move them through `APPLIED → UNDER_REVIEW → SHORTLISTED → REJECTED / HIRED` |
| User management (CRUD) | Admins create users, change roles, enable/disable accounts and delete users; every user can edit their profile |

### Who can do what

| Action | Public | Candidate | Recruiter | Admin |
|--------|:------:|:---------:|:---------:|:-----:|
| Browse and search jobs | yes | yes | yes | yes |
| Apply to a job, view/withdraw own applications | | yes | | |
| Post jobs, edit/close/delete **own** jobs | | | yes | |
| View applicants and update status for **own** jobs | | | yes | yes (any job) |
| Edit or delete any job | | | | yes |
| Manage users | | | | yes |

## Architecture

```
React (Vite)  ──HTTP/JSON + Bearer JWT──▶  Spring Boot REST API  ──JPA──▶  MySQL
```

```
job-recruitment-system/
├── backend/                       # Spring Boot API (package-by-feature)
│   └── src/main/java/com/recruitment/
│       ├── auth/                  # register, login
│       ├── user/                  # user entity, profile, admin user CRUD
│       ├── job/                   # job entity, search specifications, recruiter CRUD
│       ├── application/           # job applications and status pipeline
│       ├── security/              # JWT service, request filter, UserPrincipal
│       ├── config/                # security configuration, admin seeding
│       └── common/                # error handling, pagination helpers
├── frontend/                      # React single-page app
│   └── src/
│       ├── api/                   # fetch client + endpoint functions
│       ├── context/               # AuthContext (session state)
│       ├── components/            # Navbar, Footer, JobCard, Avatar, Icon, EmptyState, Pagination, ProtectedRoute
│       ├── hooks/                 # useApi (loading/error handling)
│       ├── pages/                 # one component per screen
│       └── utils/                 # constants and formatters
├── docs/screenshots/              # images used in this README
├── docker-compose.yml             # local MySQL
└── .github/workflows/ci.yml       # build + test on every push
```

Design notes:
- The UI is plain CSS with design tokens (no UI framework) and inline SVG icons, so it has no icon-font or CDN dependency. It is responsive and keyboard accessible.
- Controllers stay thin; business rules and ownership checks live in services.
- Requests and responses are Java records, so entities are never exposed directly.
- Validation errors and failures return one consistent JSON shape (`status`, `message`, `errors`).
- Job search uses JPA Specifications, so every filter is optional and composable.
- Deleting a user cascades to their jobs and applications at the database level (`ON DELETE CASCADE`).

## Getting started

**Prerequisites:** JDK 17+, Maven 3.9+, Node.js 18+, Docker (or a local MySQL 8).

### 1. Configure and start the database

```bash
cp .env.example .env        # then edit the values
docker compose up -d
```

### 2. Run the backend (http://localhost:8080)

```bash
cd backend
set -a; source ../.env; set +a     # loads DB_PASSWORD, JWT_SECRET, ADMIN_* into this shell
mvn spring-boot:run
```

Tables are created automatically on first start. If `ADMIN_PASSWORD` is set, an admin account is created with `ADMIN_EMAIL`.

### 3. Run the frontend (http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` to the backend, so no CORS setup is needed in development.

### Tests

```bash
cd backend && mvn test
```

## Configuration

| Variable | Default | Purpose |
|----------|---------|---------|
| `DB_URL` | `jdbc:mysql://localhost:3306/recruitment_db?...` | JDBC connection string |
| `DB_USERNAME` / `DB_PASSWORD` | `root` / *(empty)* | Database credentials |
| `JWT_SECRET` | dev-only placeholder | Token signing key, **32+ characters, required in production** |
| `JWT_EXPIRATION_MS` | `86400000` (24 h) | Token lifetime |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated allowed origins |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@example.com` / *(empty)* | First admin; created only when a password is set |
| `VITE_API_URL` (frontend) | *(empty)* | API origin when the frontend is hosted separately |

## REST API

All endpoints are under `/api`. Protected endpoints need `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | public | Register as candidate or recruiter |
| POST | `/auth/login` | public | Log in, returns token and user |
| GET / PUT | `/users/me` | any user | View or update own profile |
| GET | `/jobs` | public | Search: `keyword`, `location`, `jobType`, `minSalary`, `page`, `size` |
| GET | `/jobs/{id}` | public | Job details |
| GET | `/jobs/mine` | recruiter | Own jobs (including closed) |
| POST | `/jobs` | recruiter | Create a job |
| PUT / DELETE | `/jobs/{id}` | owner or admin | Update or delete a job |
| POST | `/jobs/{id}/applications` | candidate | Apply (`coverLetter`, `resumeUrl` optional) |
| GET | `/jobs/{id}/applications` | owner or admin | List applicants, optional `status` filter |
| GET | `/applications/mine` | candidate | Own applications |
| PATCH | `/applications/{id}/status` | owner or admin | Update application status |
| DELETE | `/applications/{id}` | candidate (owner) | Withdraw an application |
| GET / POST | `/admin/users` | admin | List (paged) or create users |
| PUT / DELETE | `/admin/users/{id}` | admin | Update role/status or delete a user |

## Known limitations and ideas

- Resumes are submitted as links; file upload is not implemented.
- The schema is managed by Hibernate (`ddl-auto=update`). Use Flyway or Liquibase for production.
- Test coverage is limited to JWT unit tests; service and controller integration tests would be a good next step.
- The JWT is stored in `localStorage`. For higher-security deployments consider httpOnly cookies with CSRF protection.
- Possible additions: email notifications, saved jobs, company profiles, interview scheduling, OpenAPI docs.

## License

[MIT](LICENSE)
