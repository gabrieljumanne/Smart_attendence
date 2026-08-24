import api from '../api/axios'

export const reportService = {
  getDashboard: () => api.get('/reports/dashboard').then(r => r.data),
  getAllStudentReports: () => api.get('/reports/students').then(r => r.data),
  getStudentReport: (id) => api.get(`/reports/students/${id}`).then(r => r.data),
  getStudentReportByRange: (id, start, end) =>
    api.get(`/reports/students/${id}/range`, { params: { start, end } }).then(r => r.data),
  getLowAttendance: (threshold = 75) =>
    api.get('/reports/low-attendance', { params: { threshold } }).then(r => r.data),
}
