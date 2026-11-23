const API_BASE = 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  requestOtp: (phone) => request('/auth/otp/request', { method: 'POST', body: JSON.stringify({ phone }) }),
  verifyOtp: (phone, code) => request('/auth/otp/verify', { method: 'POST', body: JSON.stringify({ phone, code }) }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),
  forgotPassword: (identifier) => request('/auth/password/forgot', { method: 'POST', body: JSON.stringify({ identifier }) }),
  resetPassword: (payload) => request('/auth/password/reset', { method: 'POST', body: JSON.stringify(payload) }),

  // Trees
  getMyTrees: () => request('/trees/my-trees'),
  createTree: (payload) => request('/trees', { method: 'POST', body: JSON.stringify(payload) }),
  getTreeDetails: (treeId) => request(`/trees/${treeId}`),
  getTreeVisualLayout: (treeId) => request(`/trees/${treeId}/layout`),
  addFamilyMember: (treeId, payload) => request(`/trees/${treeId}/members`, { method: 'POST', body: JSON.stringify(payload) }),
  updateFamilyMember: (treeId, memberId, payload) => request(`/trees/${treeId}/members/${memberId}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteFamilyMember: (treeId, memberId) => request(`/trees/${treeId}/members/${memberId}`, { method: 'DELETE' }),
  calculateRelationship: (treeId, sourceMemberId, targetMemberId) =>
    request(`/trees/${treeId}/relationship?sourceMemberId=${sourceMemberId}&targetMemberId=${targetMemberId}`),

  // Connections
  searchMembers: (query) => request(`/connections/search?q=${encodeURIComponent(query)}`),
  sendConnectionRequest: (payload) => request('/connections/request', { method: 'POST', body: JSON.stringify(payload) }),
  getConnectionRequests: () => request('/connections/requests'),
  respondToConnectionRequest: (requestId, action) => request(`/connections/requests/${requestId}/respond`, { method: 'POST', body: JSON.stringify({ action }) }),
  cancelConnectionRequest: (requestId) => request(`/connections/requests/${requestId}/cancel`, { method: 'POST' }),

  // Notifications
  getNotifications: () => request('/notifications'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => request('/notifications/mark-all-read', { method: 'POST' }),

  // Profile & Account
  getProfile: () => request('/users/profile'),
  updateProfile: (payload) => request('/users/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAccount: () => request('/users/account', { method: 'DELETE' }),
};
