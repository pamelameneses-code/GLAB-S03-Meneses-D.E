import { apiClient } from './apiClient'

export const productService = {
  list: (category, signal) => apiClient.get('products/', {
    params: category ? { category } : {}, signal,
  }).then(({ data }) => data),
  get: (id, signal) => apiClient.get(`products/${id}/`, { signal }).then(({ data }) => data),
  create: (fields) => apiClient.post('products/', fields).then(({ data }) => data),
  update: (id, fields) => apiClient.patch(`products/${id}/`, fields).then(({ data }) => data),
  remove: (id) => apiClient.delete(`products/${id}/`),
}
