import { apiClient } from './apiClient'

export const categoryService = {
  list: (signal) => apiClient.get('catalog/categories/', { signal }).then(({ data }) => data),
  get: (id) => apiClient.get(`catalog/categories/${id}/`).then(({ data }) => data),
  create: (fields) => apiClient.post('catalog/categories/', fields).then(({ data }) => data),
  update: (id, fields) => apiClient.patch(`catalog/categories/${id}/`, fields).then(({ data }) => data),
  remove: (id) => apiClient.delete(`catalog/categories/${id}/`),
}
