import api from '../api/axios'

export const studentService = {
  getAll: (params) => api.get('/students', { params }).then(r => r.data),
  getById: (id) => api.get(`/students/${id}`).then(r => r.data),
  getByStudentNumber: (num) => api.get(`/students/number/${num}`).then(r => r.data),
  getDepartments: () => api.get('/students/departments').then(r => r.data),
  create: (data) => api.post('/students', data).then(r => r.data),
  update: (id, data) => api.put(`/students/${id}`, data).then(r => r.data),
  toggleActive: (id) => api.patch(`/students/${id}/toggle-active`).then(r => r.data),
  delete: (id) => api.delete(`/students/${id}`),
}
