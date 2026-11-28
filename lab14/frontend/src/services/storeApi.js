import { apiClient } from './apiClient'

const authorization = (token) => ({ Authorization: `Token ${token}` })

export const authService = {
  login: (credentials) => apiClient.post('auth/login/', credentials).then(({ data }) => data),
}

export const orderService = {
  list: (token, signal) => apiClient.get('orders/', { headers: authorization(token), signal }).then(({ data }) => data),
  create: (token, items) => apiClient.post('orders/', { items }, { headers: authorization(token) }).then(({ data }) => data),
}

export const money = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
