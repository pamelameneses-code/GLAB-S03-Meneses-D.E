import { apiClient } from './apiClient'

export const categoryService = {
  list: (signal) => apiClient.get('categories/', { signal }).then(({ data }) => data),
  get: (id) => apiClient.get(`categories/${id}/`).then(({ data }) => data),
  create: (fields) => apiClient.post('categories/', fields).then(({ data }) => data),
  update: (id, fields) => apiClient.patch(`categories/${id}/`, fields).then(({ data }) => data),
  remove: (id) => apiClient.delete(`categories/${id}/`),
}
