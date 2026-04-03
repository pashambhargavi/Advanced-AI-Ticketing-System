import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
})

export const ticketsAPI = {
  create:   (data)         => API.post('/tickets/', data),
  list:     (params)       => API.get('/tickets/', { params }),
  get:      (id)           => API.get(`/tickets/${id}`),
  update:   (id, data)     => API.patch(`/tickets/${id}`, data),
  feedback: (id, helpful)  => API.post(`/tickets/${id}/feedback`, { helpful }),
  escalate: ()             => API.post('/tickets/escalate-overdue'),
}

export const employeesAPI = {
  list:       (params) => API.get('/employees/', { params }),
  create:     (data)   => API.post('/employees/', data),
  update:     (id, d)  => API.patch(`/employees/${id}`, d),
  deactivate: (id)     => API.delete(`/employees/${id}`),
}

export const analyticsAPI = {
  summary:      () => API.get('/analytics/summary'),
  deptLoad:     () => API.get('/analytics/department-load'),
  avgResolution:() => API.get('/analytics/avg-resolution'),
  topCategories:() => API.get('/analytics/top-categories'),
}
