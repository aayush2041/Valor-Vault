// API Helper for ValorVault

const API_BASE = '/api';

const getAuthHeaders = () => {
  try {
    const userStr = localStorage.getItem('vv_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user && user.token) {
        return { Authorization: `Bearer ${user.token}` };
      }
    }
  } catch (e) {
    // Ignore error
  }
  return {};
};

const authFetch = async (url, options = {}) => {
  const headers = {
    ...getAuthHeaders(),
    ...(options.headers || {})
  };
  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers
  });
  return res.json();
};

export const api = {
  // Settings
  getSettings: async () => {
    const res = await fetch(`${API_BASE}/settings`);
    return res.json();
  },
  updateSettings: async (settings, updatedBy = 'Admin') => {
    return authFetch('/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings, updatedBy })
    });
  },
  updateAdminSecurity: async (email, current_password, new_password) => {
    return authFetch('/admin/security', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, current_password, new_password })
    });
  },

  // Auth
  login: async (email, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return res.json();
  },
  register: async (name, email, phone, password) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone, password })
    });
    return res.json();
  },

  // Categories & Products
  getCategories: async () => {
    const res = await fetch(`${API_BASE}/categories`);
    return res.json();
  },
  getProducts: async (filters = {}) => {
    const query = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') query.append(k, v);
    });
    const res = await fetch(`${API_BASE}/products?${query.toString()}`);
    return res.json();
  },
  getProductByIdOrSlug: async (idOrSlug) => {
    const res = await fetch(`${API_BASE}/products/${idOrSlug}`);
    return res.json();
  },
  createProduct: async (productData) => {
    return authFetch('/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    });
  },
  updateProduct: async (id, productData) => {
    return authFetch(`/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    });
  },
  deleteProduct: async (id) => {
    return authFetch(`/products/${id}`, { method: 'DELETE' });
  },
  bulkProducts: async (action, product_ids, payload = {}) => {
    return authFetch('/products/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, product_ids, payload })
    });
  },
  duplicateProduct: async (id) => {
    return authFetch(`/products/${id}/duplicate`, {
      method: 'POST'
    });
  },
  uploadImages: async (files) => {
    let body;
    if (files instanceof FormData) {
      body = files;
    } else {
      body = new FormData();
      if (files instanceof FileList || Array.isArray(files)) {
        for (let i = 0; i < files.length; i++) {
          body.append('images', files[i]);
        }
      } else if (files instanceof File) {
        body.append('images', files);
      }
    }
    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body
    });
    return res.json();
  },
  getInventorySummary: async () => {
    return authFetch('/inventory/summary');
  },
  getInventoryHistory: async () => {
    return authFetch('/admin/inventory/history');
  },
  getProductInventory: async (id) => {
    return authFetch(`/products/${id}/inventory`);
  },
  adjustProductStock: async (id, typeOrData, qty, reason) => {
    const payload = typeof typeOrData === 'object' && typeOrData !== null
      ? typeOrData
      : { adjustment_type: typeOrData, quantity: qty, reason };
    return authFetch(`/products/${id}/stock-adjustment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  },
  addVaultItem: async (id, itemData) => {
    return authFetch(`/products/${id}/inventory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itemData)
    });
  },
  updateVaultItem: async (id, itemId, itemData) => {
    return authFetch(`/products/${id}/inventory/${itemId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itemData)
    });
  },
  deleteVaultItem: async (id, itemId) => {
    return authFetch(`/products/${id}/inventory/${itemId}`, {
      method: 'DELETE'
    });
  },

  // Coupons
  validateCoupon: async (code, order_amount, category_id) => {
    const res = await fetch(`${API_BASE}/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, order_amount, category_id })
    });
    return res.json();
  },
  getCoupons: async () => {
    return authFetch('/coupons');
  },
  createCoupon: async (couponData) => {
    return authFetch('/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(couponData)
    });
  },
  updateCoupon: async (id, couponData) => {
    return authFetch(`/coupons/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(couponData)
    });
  },
  setCouponStatus: async (id, is_active) => {
    return authFetch(`/coupons/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active })
    });
  },
  deleteCoupon: async (id) => {
    return authFetch(`/coupons/${id}`, { method: 'DELETE' });
  },

  // Orders
  createOrder: async (orderPayload, idempotencyKey = null) => {
    const headers = {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    };
    if (idempotencyKey) {
      headers['Idempotency-Key'] = idempotencyKey;
    }
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        ...orderPayload,
        ...(idempotencyKey ? { idempotency_key: idempotencyKey } : {})
      })
    });
    return res.json();
  },
  getOrders: async (filters = {}) => {
    const query = new URLSearchParams(filters);
    const res = await fetch(`${API_BASE}/orders?${query.toString()}`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },
  getAllOrders: async (filters = {}) => {
    const query = new URLSearchParams(filters);
    return authFetch(`/orders?${query.toString()}`);
  },
  getOrderByIdOrNumber: async (idOrNumber) => {
    const res = await fetch(`${API_BASE}/orders/${idOrNumber}`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },

  // Payments
  initiatePayment: async (orderId, gateway = 'UPI') => {
    const res = await fetch(`${API_BASE}/payments/initiate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ order_id: orderId, gateway })
    });
    return res.json();
  },
  verifyGatewayPayment: async (payload) => {
    const headers = { 'Content-Type': 'application/json', ...getAuthHeaders() };
    if (payload.idempotency_key) {
      headers['Idempotency-Key'] = payload.idempotency_key;
    }
    const res = await fetch(`${API_BASE}/payments/verify`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });
    return res.json();
  },
  sendPaymentWebhook: async (payload, signature = null) => {
    const headers = { 'Content-Type': 'application/json' };
    if (signature) {
      headers['x-webhook-signature'] = signature;
    }
    const res = await fetch(`${API_BASE}/payments/webhook`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });
    return res.json();
  },
  submitPayment: async (orderId, formData) => {
    let options = { method: 'POST', headers: getAuthHeaders() };
    if (formData instanceof FormData) {
      options.body = formData;
    } else {
      options.headers = { ...options.headers, 'Content-Type': 'application/json' };
      options.body = JSON.stringify(formData);
    }
    const res = await fetch(`${API_BASE}/orders/${orderId}/payment`, options);
    return res.json();
  },

  // Admin Verification & Order Operations
  getVerificationQueue: async () => {
    return authFetch('/admin/payments/queue');
  },
  verifyPayment: async (orderId, action, rejection_reason = '', admin_notes = '', verified_by = 'ValorVault Admin') => {
    return authFetch(`/admin/payments/${orderId}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, rejection_reason, admin_notes, verified_by })
    });
  },
  updateOrderStatus: async (orderId, status, payment_status = null, admin_notes = '') => {
    return authFetch(`/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, payment_status, admin_notes })
    });
  },
  cancelOrder: async (orderId, reason = 'Cancelled by administrator') => {
    return authFetch(`/admin/orders/${orderId}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason })
    });
  },

  // Customer Management
  getCustomers: async (filters = {}) => {
    const query = new URLSearchParams(filters);
    return authFetch(`/admin/customers?${query.toString()}`);
  },
  getCustomerById: async (id) => {
    return authFetch(`/admin/customers/${id}`);
  },
  updateCustomerStatus: async (id, status) => {
    return authFetch(`/admin/customers/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
  },

  // Deliveries
  getOrderDelivery: async (orderId) => {
    const res = await fetch(`${API_BASE}/orders/${orderId}/delivery`, {
      headers: getAuthHeaders()
    });
    return res.json();
  },
  adminDeliverOrder: async (orderId, delivery_data, delivery_notes, admin_name) => {
    return authFetch(`/admin/orders/${orderId}/deliver`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ delivery_data, delivery_notes, admin_name })
    });
  },
  acknowledgeDelivery: async (orderId) => {
    const res = await fetch(`${API_BASE}/orders/${orderId}/acknowledge-delivery`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return res.json();
  },

  // Refunds
  requestRefund: async (orderId, reason, customer_name) => {
    const res = await fetch(`${API_BASE}/orders/${orderId}/refund-request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason, customer_name })
    });
    return res.json();
  },
  decideRefund: async (orderId, decision, reason, admin_name) => {
    return authFetch(`/admin/orders/${orderId}/refund-decision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, reason, admin_name })
    });
  },

  // Support Tickets
  createTicket: async (ticketData) => {
    const res = await fetch(`${API_BASE}/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ticketData)
    });
    return res.json();
  },
  getTickets: async (filters = {}) => {
    const query = new URLSearchParams(filters);
    const res = await fetch(`${API_BASE}/tickets?${query.toString()}`);
    return res.json();
  },
  getAllTickets: async (filters = {}) => {
    const query = new URLSearchParams(filters);
    return authFetch(`/tickets?${query.toString()}`);
  },
  replyTicket: async (id, reply, status, admin_name) => {
    return authFetch(`/tickets/${id}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reply, status, admin_name })
    });
  },

  // Reviews
  getReviews: async (productId) => {
    const res = await fetch(`${API_BASE}/reviews${productId ? `?product_id=${productId}` : ''}`);
    return res.json();
  },
  createReview: async (reviewData) => {
    const res = await fetch(`${API_BASE}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewData)
    });
    return res.json();
  },

  // Cart Validation
  validateCart: async (items) => {
    const res = await fetch(`${API_BASE}/cart/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items })
    });
    return res.json();
  },

  // Wishlist
  getWishlist: async () => {
    return authFetch('/wishlist');
  },
  addToWishlist: async (productId) => {
    return authFetch('/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: productId })
    });
  },
  removeFromWishlist: async (productId) => {
    return authFetch(`/wishlist/${productId}`, { method: 'DELETE' });
  },
  syncWishlist: async (productIds) => {
    return authFetch('/wishlist/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_ids: productIds })
    });
  },

  // Product Status
  setProductStatus: async (id, status) => {
    return authFetch(`/products/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
  },

  // Admin Stats & Audit Logs
  getAdminStats: async () => {
    return authFetch('/admin/stats');
  },
  getAuditLogs: async () => {
    return authFetch('/admin/audit-logs');
  }
};
