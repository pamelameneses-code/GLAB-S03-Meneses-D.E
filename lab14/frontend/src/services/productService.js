import { apiClient } from './apiClient'

export const productService = {
  list: (category, signal) => apiClient.get('catalog/products/', {
    params: category ? { category } : {}, signal,
  }).then(({ data }) => data),
  get: (id, signal) => apiClient.get(`catalog/products/${id}/`, { signal }).then(({ data }) => data),
  create: (fields) => apiClient.post('catalog/products/', fields).then(({ data }) => data),
  update: (id, fields) => apiClient.patch(`catalog/products/${id}/`, fields).then(({ data }) => data),
  remove: (id) => apiClient.delete(`catalog/products/${id}/`),
}
