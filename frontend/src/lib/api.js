const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const buildHeaders = (headers, token, isFormData) => {
  const finalHeaders = { ...headers };

  if (!isFormData) {
    finalHeaders["Content-Type"] = "application/json";
  }

  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  return finalHeaders;
};

const apiRequest = async (
  endpoint,
  { method = "GET", body, headers = {}, token, isFormData = false } = {}
) => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: buildHeaders(headers, token, isFormData),
    credentials: "include",
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
};

export const portfolioApi = {
  getProfile: () => apiRequest("/profile"),
  getProjects: () => apiRequest("/projects"),
  getSkills: () => apiRequest("/skills"),
  sendContactMessage: (payload) =>
    apiRequest("/contact", { method: "POST", body: payload }),
};

export const adminApi = {
  login: (payload) =>
    apiRequest("/admin/auth/login", { method: "POST", body: payload }),
  me: (token) => apiRequest("/admin/auth/me", { token }),
  logout: (token) => apiRequest("/admin/auth/logout", { method: "POST", token }),
  getProjects: (token) => apiRequest("/admin/projects", { token }),
  createProject: (token, formData) =>
    apiRequest("/admin/projects", {
      method: "POST",
      token,
      body: formData,
      isFormData: true,
    }),
  deleteProject: (token, id) =>
    apiRequest(`/admin/projects/${id}`, { method: "DELETE", token }),
  getSkills: (token) => apiRequest("/admin/skills", { token }),
  createSkill: (token, formData) =>
    apiRequest("/admin/skills", {
      method: "POST",
      token,
      body: formData,
      isFormData: true,
    }),
  deleteSkill: (token, id) =>
    apiRequest(`/admin/skills/${id}`, { method: "DELETE", token }),
  getProfile: (token) => apiRequest("/admin/profile", { token }),
  saveProfile: (token, payload, isFormData = false) =>
    apiRequest("/admin/profile", {
      method: "PUT",
      token,
      body: payload,
      isFormData,
    }),
  getMessages: (token) => apiRequest("/admin/messages", { token }),
  updateMessageStatus: (token, id, payload) =>
    apiRequest(`/admin/messages/${id}/status`, {
      method: "PATCH",
      token,
      body: payload,
    }),
  deleteMessage: (token, id) =>
    apiRequest(`/admin/messages/${id}`, { method: "DELETE", token }),
  uploadFile: (token, formData) =>
    apiRequest("/admin/uploads", {
      method: "POST",
      token,
      body: formData,
      isFormData: true,
    }),
};
