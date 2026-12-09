import { request } from "./client.js";

export const authApi = {
  login: (body) => request("/auth/login", { method: "POST", body }),
  register: (body) => request("/auth/register", { method: "POST", body }),
};

export const usersApi = {
  me: () => request("/users/me"),
  updateMe: (body) => request("/users/me", { method: "PUT", body }),
};

export const jobsApi = {
  search: (params) => request("/jobs", { params }),
  get: (id) => request(`/jobs/${id}`),
  mine: (params) => request("/jobs/mine", { params }),
  create: (body) => request("/jobs", { method: "POST", body }),
  update: (id, body) => request(`/jobs/${id}`, { method: "PUT", body }),
  remove: (id) => request(`/jobs/${id}`, { method: "DELETE" }),
};

export const applicationsApi = {
  apply: (jobId, body) => request(`/jobs/${jobId}/applications`, { method: "POST", body }),
  forJob: (jobId, status) => request(`/jobs/${jobId}/applications`, { params: { status } }),
  mine: () => request("/applications/mine"),
  updateStatus: (id, status) =>
    request(`/applications/${id}/status`, { method: "PATCH", body: { status } }),
  withdraw: (id) => request(`/applications/${id}`, { method: "DELETE" }),
};

export const adminApi = {
  listUsers: (params) => request("/admin/users", { params }),
  createUser: (body) => request("/admin/users", { method: "POST", body }),
  updateUser: (id, body) => request(`/admin/users/${id}`, { method: "PUT", body }),
  deleteUser: (id) => request(`/admin/users/${id}`, { method: "DELETE" }),
};
