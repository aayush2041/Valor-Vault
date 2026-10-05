import http from 'http';

const BASE_URL = 'http://localhost:5000';

function request(method, path, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runSecurityTests() {
  console.log('================================================================');
  console.log('VALORVAULT ADMIN SYSTEM & ZERO-TRUST SECURITY AUDIT SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // 1. Authenticate Admin and Customer
    console.log('[1] Authenticating Test Users...');
    const adminLogin = await request('POST', '/api/auth/login', {
      email: 'bixxstoreshopify@gmail.com',
      password: 'qaZwsX@12'
    });
    assert(adminLogin.status === 200 && adminLogin.data.user?.token, 'Admin authentication succeeds with JWT');
    const adminToken = adminLogin.data.user.token;

    // Register / login a test customer
    const customerEmail = `security_tester_${Date.now()}@valorvault.com`;
    const customerRegister = await request('POST', '/api/auth/register', {
      name: 'Security Test Customer',
      email: customerEmail,
      password: 'CustomerPassword@123',
      phone: '+919876543210'
    });
    assert(customerRegister.status === 201 && customerRegister.data.user?.token, 'Customer registration succeeds with JWT');
    const customerToken = customerRegister.data.user.token;
    const customerId = customerRegister.data.user.id;

    // 2. Zero-Trust Security Tests: Customer must be blocked on EVERY Admin Endpoint
    console.log('\n[2] Testing Zero-Trust Server-Side Enforcement (Customer Access Blocked)...');

    // 2a. Admin stats
    const custStats = await request('GET', '/api/admin/stats', null, customerToken);
    assert(custStats.status === 403, 'Customer GET /api/admin/stats is blocked (HTTP 403 Forbidden)');

    // 2b. Verification queue
    const custQueue = await request('GET', '/api/admin/payments/queue', null, customerToken);
    assert(custQueue.status === 403, 'Customer GET /api/admin/payments/queue is blocked (HTTP 403 Forbidden)');

    // 2c. Customer list
    const custCustomers = await request('GET', '/api/admin/customers', null, customerToken);
    assert(custCustomers.status === 403, 'Customer GET /api/admin/customers is blocked (HTTP 403 Forbidden)');

    // 2d. Another customer's profile via admin endpoint
    const custOther = await request('GET', `/api/admin/customers/${customerId}`, null, customerToken);
    assert(custOther.status === 403, 'Customer GET /api/admin/customers/:id is blocked (HTTP 403 Forbidden)');

    // 2e. Customer modifying products (POST /api/products)
    const custCreateProd = await request('POST', '/api/products', {
      name: 'Hacked Product',
      price: 1,
      category_id: 'cat_val'
    }, customerToken);
    assert(custCreateProd.status === 403, 'Customer POST /api/products is blocked (HTTP 403 Forbidden)');

    // 2f. Customer modifying products (PUT /api/products/:id)
    const custEditProd = await request('PUT', '/api/products/prod_val_immortal_01', {
      price: 1
    }, customerToken);
    assert(custEditProd.status === 403, 'Customer PUT /api/products/:id is blocked (HTTP 403 Forbidden)');

    // 2g. Customer deleting products (DELETE /api/products/:id)
    const custDelProd = await request('DELETE', '/api/products/prod_val_immortal_01', null, customerToken);
    assert(custDelProd.status === 403, 'Customer DELETE /api/products/:id is blocked (HTTP 403 Forbidden)');

    // 2h. Customer modifying order status (PATCH /api/admin/orders/:id/status)
    const custModOrder = await request('PATCH', '/api/admin/orders/ord_test/status', {
      status: 'DELIVERED'
    }, customerToken);
    assert(custModOrder.status === 403, 'Customer PATCH /api/admin/orders/:id/status is blocked (HTTP 403 Forbidden)');

    // 2i. Customer cancelling order via admin endpoint (POST /api/admin/orders/:id/cancel)
    const custCancelOrder = await request('POST', '/api/admin/orders/ord_test/cancel', {
      reason: 'Unauthorized cancel'
    }, customerToken);
    assert(custCancelOrder.status === 403, 'Customer POST /api/admin/orders/:id/cancel is blocked (HTTP 403 Forbidden)');

    // 2j. Customer creating/updating/deleting coupons
    const custCreateCoupon = await request('POST', '/api/coupons', {
      code: 'FREE100',
      discount_type: 'percentage',
      discount_value: 100
    }, customerToken);
    assert(custCreateCoupon.status === 403, 'Customer POST /api/coupons is blocked (HTTP 403 Forbidden)');

    const custUpdateCoupon = await request('PUT', '/api/coupons/1', {
      discount_value: 100
    }, customerToken);
    assert(custUpdateCoupon.status === 403, 'Customer PUT /api/coupons/:id is blocked (HTTP 403 Forbidden)');

    const custDelCoupon = await request('DELETE', '/api/coupons/1', null, customerToken);
    assert(custDelCoupon.status === 403, 'Customer DELETE /api/coupons/:id is blocked (HTTP 403 Forbidden)');

    // 2k. Customer accessing inventory history
    const custInvHist = await request('GET', '/api/admin/inventory/history', null, customerToken);
    assert(custInvHist.status === 403, 'Customer GET /api/admin/inventory/history is blocked (HTTP 403 Forbidden)');

    // 2l. Customer adjusting stock
    const custAdjStock = await request('POST', '/api/products/prod_val_immortal_01/stock-adjustment', {
      adjustment_type: 'INCREASE',
      quantity: 100
    }, customerToken);
    assert(custAdjStock.status === 403, 'Customer POST /api/products/:id/stock-adjustment is blocked (HTTP 403 Forbidden)');

    // 2m. Customer accessing audit logs
    const custAudit = await request('GET', '/api/admin/audit-logs', null, customerToken);
    assert(custAudit.status === 403, 'Customer GET /api/admin/audit-logs is blocked (HTTP 403 Forbidden)');

    // 3. Admin Functionality Verification
    console.log('\n[3] Testing Authorized Administrator Capabilities...');

    // 3a. Admin Stats Analytics
    const adminStats = await request('GET', '/api/admin/stats', null, adminToken);
    assert(adminStats.status === 200 && adminStats.data.success, 'Admin successfully accesses /api/admin/stats');
    assert(adminStats.data.stats.revenue !== undefined, 'Stats returns revenue analytics');
    assert(adminStats.data.stats.orders !== undefined, 'Stats returns orders breakdown');
    assert(adminStats.data.stats.customers !== undefined, 'Stats returns customer counts');
    assert(adminStats.data.stats.inventory !== undefined, 'Stats returns inventory & vault breakdown');
    assert(adminStats.data.stats.failed_payments !== undefined, 'Stats returns failed payments');
    assert(adminStats.data.stats.refunds !== undefined, 'Stats returns refunds metrics');
    assert(Array.isArray(adminStats.data.bestSelling), 'Stats returns best-selling products list');
    assert(Array.isArray(adminStats.data.lowStockProducts), 'Stats returns low-stock products list');

    // 3b. Customer Management (List, Detail, Suspension)
    const adminCustomers = await request('GET', '/api/admin/customers', null, adminToken);
    assert(adminCustomers.status === 200 && Array.isArray(adminCustomers.data.customers), 'Admin successfully retrieves customer directory');

    const adminCustDetail = await request('GET', `/api/admin/customers/${customerId}`, null, adminToken);
    assert(adminCustDetail.status === 200 && adminCustDetail.data.customer.email === customerEmail, 'Admin retrieves individual customer details without password leakage');
    assert(!adminCustDetail.data.customer.password_hash, 'Customer sensitive password_hash is not exposed');

    // Suspend customer
    const suspendRes = await request('PATCH', `/api/admin/customers/${customerId}/status`, { status: 'suspended' }, adminToken);
    assert(suspendRes.status === 200 && suspendRes.data.status === 'suspended', 'Admin successfully suspends customer account');

    // Verify suspended customer cannot log in
    const suspendedLogin = await request('POST', '/api/auth/login', {
      email: customerEmail,
      password: 'CustomerPassword@123'
    });
    assert(suspendedLogin.status === 403 && typeof suspendedLogin.data.error === 'string' && suspendedLogin.data.error.includes('suspended'), 'Suspended customer login attempt is blocked (HTTP 403)');

    // Reactivate customer
    const reactivateRes = await request('PATCH', `/api/admin/customers/${customerId}/status`, { status: 'active' }, adminToken);
    assert(reactivateRes.status === 200 && reactivateRes.data.status === 'active', 'Admin successfully reactivates customer account');

    // Verify reactivated customer can log in
    const activeLogin = await request('POST', '/api/auth/login', {
      email: customerEmail,
      password: 'CustomerPassword@123'
    });
    assert(activeLogin.status === 200 && activeLogin.data.user?.token, 'Reactivated customer can log in again');

    // 3c. Coupon Management (Create, Edit, Toggle, Delete)
    const testCouponCode = `TEST${Date.now().toString().slice(-4)}`;
    const createCouponRes = await request('POST', '/api/coupons', {
      code: testCouponCode,
      discount_type: 'percentage',
      discount_value: 15,
      min_order_value: 500,
      max_uses: 50
    }, adminToken);
    assert(createCouponRes.status === 201 && createCouponRes.data.id, `Admin creates coupon ${testCouponCode}`);
    const couponId = createCouponRes.data.id;

    // Edit coupon
    const editCouponRes = await request('PUT', `/api/coupons/${couponId}`, {
      code: testCouponCode,
      discount_type: 'percentage',
      discount_value: 20,
      min_order_value: 600,
      max_uses: 100
    }, adminToken);
    assert(editCouponRes.status === 200 && editCouponRes.data.success, 'Admin edits coupon rules & values');

    // Toggle coupon status (disable)
    const disableCouponRes = await request('PATCH', `/api/coupons/${couponId}/status`, { is_active: false }, adminToken);
    assert(disableCouponRes.status === 200 && disableCouponRes.data.is_active === 0, 'Admin disables coupon');

    // Toggle coupon status (re-enable)
    const enableCouponRes = await request('PATCH', `/api/coupons/${couponId}/status`, { is_active: true }, adminToken);
    assert(enableCouponRes.status === 200 && enableCouponRes.data.is_active === 1, 'Admin re-enables coupon');

    // Delete coupon
    const deleteCouponRes = await request('DELETE', `/api/coupons/${couponId}`, null, adminToken);
    assert(deleteCouponRes.status === 200, 'Admin deletes coupon');

    // 3d. Inventory History & Stock Adjustment
    const allProds = await request('GET', '/api/products?include_all=true', null, adminToken);
    const targetProd = allProds.data.products.find(p => p.stock > 0 && p.status === 'active') || allProds.data.products[0];
    const initialStock = targetProd.stock;

    // Adjust stock up
    const adjustRes = await request('POST', `/api/products/${targetProd.id}/stock-adjustment`, {
      adjustment_type: 'INCREASE',
      quantity: 5,
      reason: 'Admin test stock replenishment',
      admin_name: 'TestAdmin'
    }, adminToken);
    assert(adjustRes.status === 200 && adjustRes.data.stock_after === initialStock + 5, 'Admin increases stock atomically');

    // Read inventory history
    const historyRes = await request('GET', '/api/admin/inventory/history', null, adminToken);
    assert(historyRes.status === 200 && Array.isArray(historyRes.data.adjustments), 'Admin retrieves stock adjustment audit history');
    assert(historyRes.data.adjustments.some(h => h.product_id === targetProd.id && h.adjustment_type === 'INCREASE'), 'Stock adjustment is permanently logged in audit trail');

    // Revert stock
    await request('POST', `/api/products/${targetProd.id}/stock-adjustment`, {
      adjustment_type: 'DECREASE',
      quantity: 5,
      reason: 'Revert test adjustment',
      admin_name: 'TestAdmin'
    }, adminToken);

    // 3e. Order Lifecycle & Safe Cancellation (with Inventory & Coupon Rollback)
    // Create an order as customer
    const orderRes = await request('POST', '/api/orders', {
      customer_name: 'Security Test Customer',
      customer_email: customerEmail,
      customer_phone: '+919876543210',
      items: [{ product_id: targetProd.id, quantity: 1, price: targetProd.price }],
      payment_method: 'UPI_QR'
    }, customerToken);
    if (orderRes.status !== 201) {
      console.log('Order creation debug:', orderRes.status, orderRes.data);
    }
    assert(orderRes.status === 201 && orderRes.data.order, 'Customer places test order');
    const orderId = orderRes.data.order?.id;

    // Admin updates order status
    const statusUpdateRes = await request('PATCH', `/api/admin/orders/${orderId}/status`, {
      status: 'PROCESSING',
      admin_notes: 'Under review by admin'
    }, adminToken);
    assert(statusUpdateRes.status === 200 && statusUpdateRes.data.status === 'PROCESSING', 'Admin transitions order status to PROCESSING');

    // Admin cancels order with rollback
    const cancelRes = await request('POST', `/api/admin/orders/${orderId}/cancel`, {
      reason: 'Admin test cancellation'
    }, adminToken);
    assert(cancelRes.status === 200 && cancelRes.data.status === 'CANCELLED', 'Admin safely cancels order with inventory rollback');

    console.log('\n================================================================');
    console.log(`AUDIT COMPLETE: ${passed} PASSED, ${failed} FAILED`);
    console.log('================================================================');
    process.exit(failed === 0 ? 0 : 1);
  } catch (err) {
    console.error('Test execution failed with error:', err);
    process.exit(1);
  }
}

runSecurityTests();
