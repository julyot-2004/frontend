import api from './api'

export const dashboardApi = {
  stats: () => api.get('/dashboard/stats'),
  activity: () => api.get('/dashboard/activity'),
  charts: () => api.get('/dashboard/charts'),
}