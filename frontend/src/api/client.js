const API_BASE = import.meta.env.VITE_API_URL ?? "";
const TOKEN_KEY = "recruitment.token";

export const tokenStorage = {
  get: () => {
    try {
      return window.localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (token) => {
    try {
      window.localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* storage unavailable: the session simply will not survive a refresh */
    }
  },
  clear: () => {
    try {
      window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  },
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function extractMessage(payload, status) {
  if (payload?.errors && Object.keys(payload.errors).length > 0) {
    return Object.entries(payload.errors)
      .map(([field, message]) => `${field}: ${message}`)
      .join(". ");
  }
  return payload?.message ?? `Request failed (${status})`;
}

/** Thin fetch wrapper: adds the JWT, serialises JSON and turns failures into ApiError. */
export async function request(path, { method = "GET", body, params } = {}) {
  const url = new URL(`${API_BASE}/api${path}`, window.location.origin);
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  });

  const token = tokenStorage.get();
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Cannot reach the server. Please try again.", 0);
  }

  if (response.status === 204) return null;

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token) {
      // The stored token is no longer valid (expired, or the account was removed).
      tokenStorage.clear();
      window.dispatchEvent(new Event("auth:expired"));
    }
    throw new ApiError(extractMessage(payload, response.status), response.status);
  }
  return payload;
}
