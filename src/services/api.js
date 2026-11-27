import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL;

if (!BASE_URL && import.meta.env.PROD) {
  console.error('Missing VITE_API_URL');
}

const api = axios.create({
  timeout: 15000,
});

const getToken = () => localStorage.getItem('unifix_admin_token')

const authHeaders = () => {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status
    if (status === 401 || status === 403) {
      try { localStorage.removeItem('unifix_admin_token') } catch {}
      if (!window.location.pathname.includes('/login')) window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const adminAPI = {
  login: (email, password) =>
    api.post(`${BASE_URL}/admin/login`, { email, password }, { timeout: 15000 }),

  getAllStaff: (clientHash) =>
    api.get(`${BASE_URL}/admin/all-staff?limit=100`, { headers: { ...authHeaders(), ...(clientHash ? { 'x-client-hash': clientHash } : {}) } }),

  getStaff: (uid) =>
    api.get(`${BASE_URL}/admin/staff/${uid}`, { headers: authHeaders() }),

  getStats: () =>
    api.get(`${BASE_URL}/admin/stats?_=${Date.now()}`, { headers: authHeaders() }),

getAllComplaints: (clientHash) =>
    api.get(`${BASE_URL}/admin/all-complaints?limit=50`, { headers: { ...authHeaders(), ...(clientHash ? { 'x-client-hash': clientHash } : {}) } }),

  getAllUsers: (clientHash) =>
    api.get(`${BASE_URL}/admin/all-users?limit=100`, { headers: { ...authHeaders(), ...(clientHash ? { 'x-client-hash': clientHash } : {}) } }),

  getUserIdCard: (uid) =>
    api.get(`${BASE_URL}/admin/user/${uid}/idcard`, { headers: authHeaders() }),

  approveStaff: (uid) =>
    api.post(`${BASE_URL}/admin/approve-staff`, { uid }, { headers: authHeaders() }),

  rejectStaff: (uid, rejectionMessage) =>
    api.post(`${BASE_URL}/admin/reject-staff`, { uid, rejectionMessage }, { headers: authHeaders() }),

  getIdCardRequests: () =>
    api.get(`${BASE_URL}/admin/idcard-requests?limit=50&_=${Date.now()}`, { headers: authHeaders() }),

  approveIdCard: (requestId) =>
    api.post(`${BASE_URL}/admin/approve-idcard`, { requestId }, { headers: authHeaders() }),

  rejectIdCard: (requestId, reason) =>
    api.post(`${BASE_URL}/admin/reject-idcard`, { requestId, reason }, { headers: authHeaders() }),

  getDeletionRequests: () =>
    api.get(`${BASE_URL}/admin/deletion-requests?_=${Date.now()}`, { headers: authHeaders() }),

  approveDeletion: (requestId) =>
    api.post(`${BASE_URL}/admin/approve-deletion`, { requestId }, { headers: authHeaders() }),

  rejectDeletion: (requestId, reason) =>
    api.post(`${BASE_URL}/admin/reject-deletion`, { requestId, reason }, { headers: authHeaders() }),

  getSecurityIssues: () =>
    api.get(`${BASE_URL}/admin/security-issues?limit=50&_=${Date.now()}`, { headers: authHeaders() }),

  resolveSecurityIssue: (issueId, resolution) =>
    api.post(`${BASE_URL}/admin/resolve-security-issue`, { issueId, resolution }, { headers: authHeaders() }),

getAllLostFound: (clientHash) =>
    api.get(`${BASE_URL}/admin/all-lost-found?limit=50`, { headers: { ...authHeaders(), ...(clientHash ? { 'x-client-hash': clientHash } : {}) } }),

getAllLostReports: (clientHash) =>
    api.get(`${BASE_URL}/admin/all-lost-reports?limit=50`, { headers: { ...authHeaders(), ...(clientHash ? { 'x-client-hash': clientHash } : {}) } }),

  forgotPassword: (email) =>
    api.post(`${BASE_URL}/auth/forgot-password`, { email }),

  validateResetOtp: (email, otp) =>
    api.post(`${BASE_URL}/auth/validate-reset-otp`, { email, otp }),

  verifyResetOtp: (email, otp, newPassword) =>
    api.post(`${BASE_URL}/auth/verify-reset-otp`, { email, otp, newPassword }),

getMasterDataAdmin: () =>
    api.get(`${BASE_URL}/master/admin/all?_=${Date.now()}`, { headers: authHeaders() }),

  createCategory: (data) =>
    api.post(`${BASE_URL}/master/categories`, data, { headers: authHeaders() }),
  updateCategory: (id, data) =>
    api.put(`${BASE_URL}/master/categories/${id}`, data, { headers: authHeaders() }),
  deleteCategory: (id) =>
    api.delete(`${BASE_URL}/master/categories/${id}`, { headers: authHeaders() }),

  createSubCategory: (data) =>
    api.post(`${BASE_URL}/master/subcategories`, data, { headers: authHeaders() }),
  updateSubCategory: (id, data) =>
    api.put(`${BASE_URL}/master/subcategories/${id}`, data, { headers: authHeaders() }),
  deleteSubCategory: (id) =>
    api.delete(`${BASE_URL}/master/subcategories/${id}`, { headers: authHeaders() }),

  createBuilding: (data) =>
    api.post(`${BASE_URL}/master/buildings`, data, { headers: authHeaders() }),
  updateBuilding: (id, data) =>
    api.put(`${BASE_URL}/master/buildings/${id}`, data, { headers: authHeaders() }),
  deleteBuilding: (id) =>
    api.delete(`${BASE_URL}/master/buildings/${id}`, { headers: authHeaders() }),

  createFloor: (data) =>
    api.post(`${BASE_URL}/master/floors`, data, { headers: authHeaders() }),
  updateFloor: (id, data) =>
    api.put(`${BASE_URL}/master/floors/${id}`, data, { headers: authHeaders() }),
  deleteFloor: (id) =>
    api.delete(`${BASE_URL}/master/floors/${id}`, { headers: authHeaders() }),

  createRoom: (data) =>
    api.post(`${BASE_URL}/master/rooms`, data, { headers: authHeaders() }),
  updateRoom: (id, data) =>
    api.put(`${BASE_URL}/master/rooms/${id}`, data, { headers: authHeaders() }),
  deleteRoom: (id) =>
    api.delete(`${BASE_URL}/master/rooms/${id}`, { headers: authHeaders() }),

  createLFCategory: (data) =>
    api.post(`${BASE_URL}/master/lf-categories`, data, { headers: authHeaders() }),
  updateLFCategory: (id, data) =>
    api.put(`${BASE_URL}/master/lf-categories/${id}`, data, { headers: authHeaders() }),
  deleteLFCategory: (id) =>
    api.delete(`${BASE_URL}/master/lf-categories/${id}`, { headers: authHeaders() }),

  getComplaintSettings: () =>
    api.get(`${BASE_URL}/complaints/settings`, { headers: authHeaders() }),

  updateComplaintSettings: (data) =>
    api.put(`${BASE_URL}/complaints/settings`, data, { headers: authHeaders() }),

  iwillHandle: (complaintId) =>
    api.post(`${BASE_URL}/admin/iwillhandle`, { complaintId }, { headers: authHeaders() }),

  markFlagResolved: (complaintId) =>
    api.post(`${BASE_URL}/admin/mark-flag-resolved`, { complaintId }, { headers: authHeaders() }),
}
