const API_BASE = (import.meta as any).env.VITE_API_URL || 'http://localhost:5000/api';

async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('agentiq_jwt_token');
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// Authentication APIs
export async function signupApi(name: string, email: string, password: string) {
  const data = await apiFetch('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password })
  });
  if (data.token) {
    localStorage.setItem('agentiq_jwt_token', data.token);
    localStorage.setItem('agentiq_user', JSON.stringify(data.user));
  }
  return data;
}

export async function loginApi(email: string, password: string) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  if (data.token) {
    localStorage.setItem('agentiq_jwt_token', data.token);
    localStorage.setItem('agentiq_user', JSON.stringify(data.user));
  }
  return data;
}

export async function googleLoginApi(name: string, email: string, googleId: string, avatarUrl?: string) {
  const data = await apiFetch('/auth/google', {
    method: 'POST',
    body: JSON.stringify({ name, email, googleId, avatarUrl })
  });
  if (data.token) {
    localStorage.setItem('agentiq_jwt_token', data.token);
    localStorage.setItem('agentiq_user', JSON.stringify(data.user));
  }
  return data;
}

export async function fetchMeApi() {
  return apiFetch('/auth/me');
}

export function logoutApi() {
  localStorage.removeItem('agentiq_jwt_token');
  localStorage.removeItem('agentiq_user');
}

export async function updateProfileApi(name: string, avatarUrl?: string | null) {
  const data = await apiFetch('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify({ name, avatarUrl })
  });
  localStorage.setItem('agentiq_user', JSON.stringify(data));
  return data;
}

export async function updateThemeApi(themePreference: string) {
  const data = await apiFetch('/auth/theme', {
    method: 'PUT',
    body: JSON.stringify({ themePreference })
  });
  // Update local storage user preference
  const userStr = localStorage.getItem('agentiq_user');
  if (userStr) {
    const user = JSON.parse(userStr);
    user.theme_preference = themePreference;
    localStorage.setItem('agentiq_user', JSON.stringify(user));
  }
  return data;
}

export async function updatePasswordApi(oldPassword: string, newPassword: string) {
  return apiFetch('/auth/password', {
    method: 'PUT',
    body: JSON.stringify({ oldPassword, newPassword })
  });
}

export async function logoutAllApi() {
  return apiFetch('/auth/logout-all', {
    method: 'POST'
  });
}

export function getAuthenticatedUser() {
  const userStr = localStorage.getItem('agentiq_user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (e) {
    return null;
  }
}

// Agents APIs
export async function fetchAgentsApi() {
  return apiFetch('/agents');
}

export async function createAgentApi(agentData: {
  name: string;
  description?: string;
  systemPrompt?: string;
  tools?: string[];
  permissions?: Record<string, any>;
}) {
  return apiFetch('/agents', {
    method: 'POST',
    body: JSON.stringify(agentData)
  });
}

export async function updateAgentApi(
  id: string,
  agentData: {
    name?: string;
    description?: string;
    systemPrompt?: string;
    tools?: string[];
    permissions?: Record<string, any>;
  }
) {
  return apiFetch(`/agents/${id}`, {
    method: 'PUT',
    body: JSON.stringify(agentData)
  });
}

export async function deleteAgentApi(id: string) {
  return apiFetch(`/agents/${id}`, {
    method: 'DELETE'
  });
}

export async function searchAgentsApi(query: string) {
  return apiFetch(`/agents/search?q=${encodeURIComponent(query)}`);
}

// Notifications APIs
export async function fetchNotificationsApi() {
  return apiFetch('/notifications');
}

export async function markNotificationReadApi(id: string) {
  return apiFetch(`/notifications/${id}/read`, {
    method: 'PUT'
  });
}

export async function markAllNotificationsReadApi() {
  return apiFetch('/notifications/read-all', {
    method: 'PUT'
  });
}

// Chat APIs
export async function createChatApi(agentId: string, title?: string) {
  return apiFetch('/chats', {
    method: 'POST',
    body: JSON.stringify({ agentId, title })
  });
}

export async function fetchChatMessagesApi(chatId: string) {
  return apiFetch(`/chats/${chatId}/messages`);
}

export async function sendChatMessageApi(
  chatId: string,
  content: string,
  targetToolName?: string,
  confirmationProvided?: boolean
) {
  return apiFetch(`/chats/${chatId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ content, targetToolName, confirmationProvided })
  });
}
