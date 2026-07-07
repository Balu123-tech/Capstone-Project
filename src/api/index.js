import api from './axiosInstance';

export const authApi = {
  register:       (data)   => api.post('/auth/register', data),
  login:          (data)   => api.post('/auth/login', data),
  logout:         ()       => api.post('/auth/logout'),
  refresh:        (data)   => api.post('/auth/refresh', data),
  getMe:          ()       => api.get('/auth/me'),
  updateMe:       (data)   => api.patch('/auth/me', data),
  changePassword: (data)   => api.post('/auth/password/change', data),
};

export const booksApi = {
  list:        (params) => api.get('/books', { params }),
  get:         (id)     => api.get(`/books/${id}`),
  bestsellers: (params) => api.get('/books/bestsellers', { params }),
  newLaunches: (params) => api.get('/books/new-launches', { params }),
  forYou:      ()       => api.get('/books/bestsellers'),   // fallback to bestsellers (no auth needed)
};

export const categoriesApi = {
  list: (params) => api.get('/categories', { params }),
  get:  (id)     => api.get(`/categories/${id}`),
};

export const reviewsApi = {
  list:   (bookId, params) => api.get(`/books/${bookId}/reviews`, { params }),
  create: (bookId, data)   => api.post(`/books/${bookId}/reviews`, data),
  update: (bookId, data)   => api.patch(`/books/${bookId}/reviews/mine`, data),
  delete: (bookId)         => api.delete(`/books/${bookId}/reviews/mine`),
};

export const cartApi = {
  get:         ()                   => api.get('/cart'),
  addItem:     (data)               => api.post('/cart/items', data),
  updateItem:  (cartItemId, data)   => api.patch(`/cart/items/${cartItemId}`, data),
  removeItem:  (cartItemId)         => api.delete(`/cart/items/${cartItemId}`),
  clearCart:   ()                   => api.delete('/cart'),
};

export const wishlistApi = {
  get:    ()       => api.get('/users/me/wishlist'),
  add:    (bookId) => api.post(`/users/me/wishlist/${bookId}`),
  remove: (bookId) => api.delete(`/users/me/wishlist/${bookId}`),
};

export const addressApi = {
  list:   ()              => api.get('/users/me/addresses'),
  create: (data)          => api.post('/users/me/addresses', data),
  update: (id, data)      => api.put(`/users/me/addresses/${id}`, data),
  delete: (id)            => api.delete(`/users/me/addresses/${id}`),
};

export const ordersApi = {
  place:      (data)    => api.post('/orders', data),
  list:       (params)  => api.get('/orders', { params }),
  get:        (id)      => api.get(`/orders/${id}`),
  cancel:     (id)      => api.post(`/orders/${id}/cancel`),
  buyAgain:   (id)      => api.post(`/orders/${id}/buy-again`),
  getShipment:(id)      => api.get(`/orders/${id}/shipment`),
  requestReturn: (id, data) => api.post(`/orders/${id}/returns`, data),
};

export const paymentsApi = {
  initiate: (data)           => api.post('/payments', data),
  confirm:  (id, data)       => api.post(`/payments/${id}/confirm`, data),
  get:      (id)             => api.get(`/payments/${id}`),
};

export const couponsApi = {
  validate: (data) => api.post('/coupons/validate', data),
};

export const giftPointsApi = {
  getBalance: () => api.get('/users/me/gift-points'),
};
