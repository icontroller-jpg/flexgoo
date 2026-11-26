import { api } from './client.js'

// Public. A signed-in customer's token is sent too, so the parcel is linked to them.
export const createOrder = (data) => api.post('/orders/', data)
export const trackOrder = (code) =>
  api.get(`/track/${encodeURIComponent(code.trim().toUpperCase())}/`, { auth: false })

// Customer
export const myOrders = () => api.get('/my-orders/')

// Dispatch
export const listOrders = () => api.get('/orders/')
export const listRiders = () => api.get('/riders/')
export const assignRider = (code, riderId) => api.patch(`/orders/${code}/`, { rider: riderId })
export const receiveCash = (riderId) => api.post(`/riders/${riderId}/receive-cash/`, {})
export const pendingRiders = () => api.get('/riders/pending/')
export const approveRider = (id, body) => api.post(`/riders/${id}/approve/`, body)

// Rider
export const myJobs = () => api.get('/my-jobs/')
export const jobAction = (code, action, body) => api.post(`/my-jobs/${code}/${action}/`, body)