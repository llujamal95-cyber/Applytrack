const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'applytrack_token';

let unauthorizedHandler = null;

/**
 * Allows AuthContext to react globally whenever a protected API call returns 401.
 */
export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

export const getStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const setStoredToken = (token) => {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage quota or private-mode access errors cleanly
  }
};

export const clearStoredToken = () => {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Reusable HTTP client for ApplyTrack backend endpoints.
 * Automatically attaches Authorization: Bearer <token> when authenticated.
 */
export const apiRequest = async (endpoint, options = {}) => {
  const { method = 'GET', body, headers = {}, includeAuth = true, signal } = options;
  const token = includeAuth ? getStoredToken() : null;

  const requestHeaders = {
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw err;
    }
    throw new ApiError(
      'Unable to connect to the server. Please verify the backend is running.',
      0
    );
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const message = data?.message || `Request failed with status ${response.status}.`;
    if (response.status === 401 && includeAuth && token && unauthorizedHandler) {
      unauthorizedHandler(message);
    }
    throw new ApiError(message, response.status);
  }

  return data;
};

export const registerUser = (payload) =>
  apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
    includeAuth: false,
  });

export const loginUser = (payload) =>
  apiRequest('/auth/login', {
    method: 'POST',
    body: payload,
    includeAuth: false,
  });

export const fetchCurrentUser = () =>
  apiRequest('/auth/me', {
    method: 'GET',
    includeAuth: true,
  });

export const fetchApplications = ({ search = '', status = 'All', signal } = {}) => {
  const params = new URLSearchParams();
  if (search.trim()) {
    params.set('search', search.trim());
  }
  if (status && status !== 'All') {
    params.set('status', status);
  }
  const query = params.toString();
  return apiRequest(`/applications${query ? `?${query}` : ''}`, {
    method: 'GET',
    includeAuth: true,
    signal,
  });
};

export const fetchApplicationById = (id) =>
  apiRequest(`/applications/${id}`, {
    method: 'GET',
    includeAuth: true,
  });

export const createApplication = (payload) =>
  apiRequest('/applications', {
    method: 'POST',
    body: payload,
    includeAuth: true,
  });

export const updateApplication = (id, payload) =>
  apiRequest(`/applications/${id}`, {
    method: 'PUT',
    body: payload,
    includeAuth: true,
  });

export const deleteApplication = (id) =>
  apiRequest(`/applications/${id}`, {
    method: 'DELETE',
    includeAuth: true,
  });

export const fetchDashboardStats = ({ signal } = {}) =>
  apiRequest('/dashboard/stats', {
    method: 'GET',
    includeAuth: true,
    signal,
  });

export const fetchInterviews = ({ upcoming = false, signal } = {}) => {
  const query = upcoming ? '?upcoming=true' : '';
  return apiRequest(`/interviews${query}`, {
    method: 'GET',
    includeAuth: true,
    signal,
  });
};

export const fetchInterviewById = (id) =>
  apiRequest(`/interviews/${id}`, {
    method: 'GET',
    includeAuth: true,
  });

export const createInterview = (payload) =>
  apiRequest('/interviews', {
    method: 'POST',
    body: payload,
    includeAuth: true,
  });

export const updateInterview = (id, payload) =>
  apiRequest(`/interviews/${id}`, {
    method: 'PUT',
    body: payload,
    includeAuth: true,
  });

export const deleteInterview = (id) =>
  apiRequest(`/interviews/${id}`, {
    method: 'DELETE',
    includeAuth: true,
  });
