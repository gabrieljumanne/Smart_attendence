import api from '../api/axios'

export const sessionService = {
  getAll: () => api.get('/attendance/sessions').then(r => r.data),
  getById: (id) => api.get(`/attendance/sessions/${id}`).then(r => r.data),
  create: (data) => api.post('/attendance/sessions', data).then(r => r.data),
  update: (id, data) => api.put(`/attendance/sessions/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/attendance/sessions/${id}`),
}

export const recordService = {
  getBySession: (sessionId) => api.get('/attendance/records', { params: { sessionId } }).then(r => r.data),
  getByStudent: (studentId) => api.get('/attendance/records', { params: { studentId } }).then(r => r.data),
  mark: (data) => api.post('/attendance/records', data).then(r => r.data),
  bulkMark: (records) => api.post('/attendance/records/bulk', records).then(r => r.data),
  update: (id, data) => api.put(`/attendance/records/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/attendance/records/${id}`),
}
