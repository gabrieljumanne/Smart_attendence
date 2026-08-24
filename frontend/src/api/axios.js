import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  res => res,
  err => {
    const data = err.response?.data
    const message = data?.message
      || (data?.errors ? JSON.stringify(data.errors) : null)
      || err.message
      || 'An unexpected error occurred'
    return Promise.reject(new Error(message))
  }
)

export default api
