import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure isolated test database and test environment
const TEST_DB_PATH = path.join(__dirname, 'test_vault_regression.db');
if (fs.existsSync(TEST_DB_PATH)) {
  fs.unlinkSync(TEST_DB_PATH);
}
if (fs.existsSync(`${TEST_DB_PATH}-wal`)) fs.unlinkSync(`${TEST_DB_PATH}-wal`);
if (fs.existsSync(`${TEST_DB_PATH}-shm`)) fs.unlinkSync(`${TEST_DB_PATH}-shm`);

process.env.NODE_ENV = 'test';
process.env.DB_PATH = TEST_DB_PATH;

// Import app and db after DB_PATH is set
const { app } = await import('./server.js');
const { default: db } = await import('./db.js');

let server;
let baseUrl;

function startServer() {
  return new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      console.log(`[TEST_SERVER] Listening on ${baseUrl} using isolated DB: ${TEST_DB_PATH}`);
      resolve();
    });
  });
}

function stopServer() {
  return new Promise((resolve) => {
    if (server) {
      server.close(() => {
        try {
          db.close();
          if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);
          if (fs.existsSync(`${TEST_DB_PATH}-wal`)) fs.unlinkSync(`${TEST_DB_PATH}-wal`);
          if (fs.existsSync(`${TEST_DB_PATH}-shm`)) fs.unlinkSync(`${TEST_DB_PATH}-shm`);
        } catch (e) {
          // ignore cleanup errors
        }
        resolve();
      });
    } else {
      resolve();
    }
  });
}

function postRequest(endpoint, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint, baseUrl);
    const data = JSON.stringify(body);
    const req = http.request(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, (res) => {
      let resBody = '';
      res.on('data', chunk => resBody += chunk);
      res.on('end', () => {
        let parsed;
        try {
          parsed = JSON.parse(resBody);
        } catch {
          parsed = resBody;
        }
        resolve({ status: res.statusCode, body: parsed });
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

let passed = 0;
let failed = 0;

function assert(condition, testName, detail = '') {
  if (condition) {
    console.log(`  [PASS] ${testName}`);
    passed++;
  } else {
    console.error(`  [FAIL] ${testName} ${detail ? `- ${detail}` : ''}`);
    failed++;
  }
}

function insertProduct(id, name, slug, price, stock, delivery_type = 'account') {
  db.prepare(`
    INSERT INTO products (id, name, slug, price, stock, status, delivery_type, category_id, images, specs)
    VALUES (?, ?, ?, ?, ?, 'active', ?, 'cat_val', '["/uploads/test.png"]', '{"Rank":"Diamond"}')
  `).run(id, name, slug, price, stock, delivery_type);
}

async function runRegressionSuite() {
  console.log('========================================================================');
  console.log('  VALORVAULT DIGITAL VAULT & CHECKOUT CONCURRENCY REGRESSION TEST SUITE');
  console.log('========================================================================\n');

  await startServer();

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Zero Vault Records with Manual Fulfillment
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 1: Zero Vault Records with Manual Fulfillment ---');
    const p1Id = 'prod_test_manual_001';
    insertProduct(p1Id, 'Valorant Manual Account (Zero Vault)', 'valorant-manual-zero-vault', 4999, 2);

    const checkout1 = await postRequest('/api/checkout', {
      customer_name: 'Manual Fulfillment Customer',
      customer_email: 'manual_cust@example.com',
      customer_phone: '+91 9876543210',
      items: [{ product_id: p1Id, quantity: 1 }]
    });

    assert(checkout1.status === 201 && checkout1.body.success === true, 'Checkout succeeds for product with zero vault records');
    assert(checkout1.body.order?.status === 'PENDING_PAYMENT', 'Order status is PENDING_PAYMENT');

    const p1Updated = db.prepare('SELECT stock, status FROM products WHERE id = ?').get(p1Id);
    assert(p1Updated.stock === 1, 'Product catalog stock atomically decremented from 2 to 1');

    const vaultCount1 = db.prepare('SELECT COUNT(*) as c FROM inventory_vault WHERE product_id = ?').get(p1Id).c;
    assert(vaultCount1 === 0, 'No fake or fabricated vault records were created');

    const orderItems1 = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(checkout1.body.order.id);
    assert(orderItems1.length === 1 && orderItems1[0].quantity === 1, 'Order item recorded accurately');

    // -------------------------------------------------------------------------
    // TEST 2: Sufficient Vault Inventory (Exact Quantity Available)
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 2: Sufficient Vault Inventory (2 Requested, 2 Available) ---');
    const p2Id = 'prod_test_vault_suff_002';
    insertProduct(p2Id, 'Valorant Vault Backed Account (2 Stock)', 'valorant-vault-suff', 5999, 2);

    const v2_1 = 'vlt_suff_1';
    const v2_2 = 'vlt_suff_2';
    db.prepare(`
      INSERT INTO inventory_vault (id, product_id, item_type, secret_data, title, status, is_allocated)
      VALUES (?, ?, 'account_credentials', '{"user":"vault1","pass":"pass1"}', 'Account #1', 'AVAILABLE', 0)
    `).run(v2_1, p2Id);
    db.prepare(`
      INSERT INTO inventory_vault (id, product_id, item_type, secret_data, title, status, is_allocated)
      VALUES (?, ?, 'account_credentials', '{"user":"vault2","pass":"pass2"}', 'Account #2', 'AVAILABLE', 0)
    `).run(v2_2, p2Id);

    const checkout2 = await postRequest('/api/checkout', {
      customer_name: 'Vault Full Customer',
      customer_email: 'vault_full@example.com',
      customer_phone: '+91 9876543211',
      items: [{ product_id: p2Id, quantity: 2 }]
    });

    assert(checkout2.status === 201 && checkout2.body.success === true, 'Checkout succeeds when vault has sufficient inventory');
    const p2Updated = db.prepare('SELECT stock, status FROM products WHERE id = ?').get(p2Id);
    assert(p2Updated.stock === 0, 'Product stock decremented from 2 to 0');
    assert(p2Updated.status === 'out_of_stock', 'Product status automatically marked out_of_stock when stock reaches 0');

    const reservedVaults = db.prepare("SELECT * FROM inventory_vault WHERE product_id = ? AND status = 'RESERVED'").all(p2Id);
    assert(reservedVaults.length === 2, 'Exactly 2 vault records transitioned to RESERVED status');
    assert(reservedVaults.every(v => v.allocated_to_order_id === checkout2.body.order.id), 'Vault records correctly allocated to order ID');

    // -------------------------------------------------------------------------
    // TEST 3: Insufficient Vault Inventory (0 Available out of N Records)
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 3: Insufficient Vault Inventory (0 Available out of N Records) ---');
    const p3Id = 'prod_test_vault_empty_003';
    insertProduct(p3Id, 'Valorant Vault Empty Account', 'valorant-vault-empty', 6999, 1);

    const v3_1 = 'vlt_sold_1';
    db.prepare(`
      INSERT INTO inventory_vault (id, product_id, item_type, secret_data, title, status, is_allocated, allocated_to_order_id)
      VALUES (?, ?, 'account_credentials', '{"user":"sold1"}', 'Sold Account', 'SOLD', 1, 'ord_previous_paid')
    `).run(v3_1, p3Id);

    const checkout3 = await postRequest('/api/checkout', {
      customer_name: 'Unlucky Customer',
      customer_email: 'unlucky@example.com',
      customer_phone: '+91 9876543212',
      items: [{ product_id: p3Id, quantity: 1 }]
    });

    assert(checkout3.status >= 400 && checkout3.body.success === false, 'Checkout rejected when no vault items are available');
    assert(
      typeof checkout3.body.error === 'string' && checkout3.body.error.includes('Insufficient digital vault inventory'),
      'Clear descriptive error returned to customer'
    );

    const p3Rollback = db.prepare('SELECT stock FROM products WHERE id = ?').get(p3Id);
    assert(p3Rollback.stock === 1, 'Product catalog stock preserved/rolled back (not decremented)');

    const v3StillSold = db.prepare('SELECT status, allocated_to_order_id FROM inventory_vault WHERE id = ?').get(v3_1);
    assert(v3StillSold.status === 'SOLD' && v3StillSold.allocated_to_order_id === 'ord_previous_paid', 'Pre-existing SOLD vault item completely untouched');

    // -------------------------------------------------------------------------
    // TEST 4: Partially Available Vault Inventory (Never Partial Reservation)
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 4: Partial Inventory (Requested: 2, Available: 1) ---');
    const p4Id = 'prod_test_vault_partial_004';
    insertProduct(p4Id, 'Valorant Partial Vault Product', 'valorant-partial-vault', 7999, 3);

    const v4_avail = 'vlt_partial_avail';
    const v4_sold = 'vlt_partial_sold';
    db.prepare(`
      INSERT INTO inventory_vault (id, product_id, item_type, secret_data, title, status, is_allocated)
      VALUES (?, ?, 'account_credentials', '{"user":"avail"}', 'Avail Acc', 'AVAILABLE', 0)
    `).run(v4_avail, p4Id);
    db.prepare(`
      INSERT INTO inventory_vault (id, product_id, item_type, secret_data, title, status, is_allocated, allocated_to_order_id)
      VALUES (?, ?, 'account_credentials', '{"user":"sold"}', 'Sold Acc', 'SOLD', 1, 'ord_prior')
    `).run(v4_sold, p4Id);

    const checkout4 = await postRequest('/api/checkout', {
      customer_name: 'Multi Item Customer',
      customer_email: 'multi_cust@example.com',
      customer_phone: '+91 9876543213',
      items: [{ product_id: p4Id, quantity: 2 }]
    });

    assert(checkout4.status >= 400 && checkout4.body.success === false, 'Checkout rejected when requested quantity exceeds available vault items');
    assert(
      typeof checkout4.body.error === 'string' && checkout4.body.error.includes('Requested: 2, available in vault: 1'),
      'Error identifies exact requested vs available mismatch'
    );

    // CRUCIAL: Verify that the 1 available item was NOT reserved
    const v4AvailCheck = db.prepare('SELECT status, allocated_to_order_id FROM inventory_vault WHERE id = ?').get(v4_avail);
    assert(v4AvailCheck.status === 'AVAILABLE' && v4AvailCheck.allocated_to_order_id === null, 'CRUCIAL: The available vault item was NEVER partially reserved');

    const p4Rollback = db.prepare('SELECT stock FROM products WHERE id = ?').get(p4Id);
    assert(p4Rollback.stock === 3, 'Product catalog stock completely rolled back to original 3');

    // -------------------------------------------------------------------------
    // TEST 5: Concurrent Checkout Attempts on Limited Vault Inventory
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 5: Concurrent Checkout Race Condition (Vault Item) ---');
    const p5Id = 'prod_test_vault_race_005';
    insertProduct(p5Id, 'Valorant Race Condition Account', 'valorant-race-cond', 8999, 1);

    const v5_single = 'vlt_race_single';
    db.prepare(`
      INSERT INTO inventory_vault (id, product_id, item_type, secret_data, title, status, is_allocated)
      VALUES (?, ?, 'account_credentials', '{"user":"racer"}', 'Single Race Acc', 'AVAILABLE', 0)
    `).run(v5_single, p5Id);

    // Launch two simultaneous checkout requests
    const [resA, resB] = await Promise.all([
      postRequest('/api/checkout', {
        customer_name: 'Racer Alice',
        customer_email: 'alice_race@example.com',
        customer_phone: '+91 9876543214',
        items: [{ product_id: p5Id, quantity: 1 }]
      }),
      postRequest('/api/checkout', {
        customer_name: 'Racer Bob',
        customer_email: 'bob_race@example.com',
        customer_phone: '+91 9876543215',
        items: [{ product_id: p5Id, quantity: 1 }]
      })
    ]);

    const successes = [resA, resB].filter(r => r.status === 201 && r.body.success === true);
    const failures = [resA, resB].filter(r => r.status >= 400 || r.body.success === false);

    assert(successes.length === 1, 'Exactly 1 concurrent request succeeded');
    assert(failures.length === 1, 'Exactly 1 concurrent request was rejected');

    const p5Stock = db.prepare('SELECT stock, status FROM products WHERE id = ?').get(p5Id);
    assert(p5Stock.stock === 0, 'Catalog stock ends at exactly 0 (no double-spend)');

    const v5Reserved = db.prepare('SELECT status, allocated_to_order_id FROM inventory_vault WHERE id = ?').get(v5_single);
    assert(v5Reserved.status === 'RESERVED' && v5Reserved.allocated_to_order_id === successes[0].body.order.id, 'Vault item is cleanly reserved to the winning order only');

    // -------------------------------------------------------------------------
    // TEST 6: Concurrent Checkout Race Condition (Zero Vault / Manual Fulfillment)
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 6: Concurrent Checkout Race Condition (Zero Vault Manual) ---');
    const p6Id = 'prod_test_manual_race_006';
    insertProduct(p6Id, 'Manual Fulfillment Single Stock', 'manual-race-stock', 3499, 1);

    const [manA, manB] = await Promise.all([
      postRequest('/api/checkout', {
        customer_name: 'Manual Racer 1',
        customer_email: 'man1@example.com',
        customer_phone: '+91 9876543216',
        items: [{ product_id: p6Id, quantity: 1 }]
      }),
      postRequest('/api/checkout', {
        customer_name: 'Manual Racer 2',
        customer_email: 'man2@example.com',
        customer_phone: '+91 9876543217',
        items: [{ product_id: p6Id, quantity: 1 }]
      })
    ]);

    const manSuccesses = [manA, manB].filter(r => r.status === 201 && r.body.success === true);
    const manFailures = [manA, manB].filter(r => r.status >= 400 || r.body.success === false);

    assert(manSuccesses.length === 1, 'Exactly 1 manual-fulfillment concurrent checkout succeeded');
    assert(manFailures.length === 1, 'Second concurrent checkout rejected due to atomic stock check');
    assert(manFailures[0].body.error.includes('Insufficient stock'), 'Error reason is Insufficient stock');

    const p6Stock = db.prepare('SELECT stock FROM products WHERE id = ?').get(p6Id);
    assert(p6Stock.stock === 0, 'Manual catalog stock is exactly 0 (no negative stock)');

    // -------------------------------------------------------------------------
    // TEST 7: Preservation of Existing Linked Reservations
    // -------------------------------------------------------------------------
    console.log('\n--- TEST 7: Preservation of Existing Linked Reservations ---');
    const existingReserved = db.prepare("SELECT * FROM inventory_vault WHERE status = 'RESERVED'").all();
    const existingSold = db.prepare("SELECT * FROM inventory_vault WHERE status = 'SOLD'").all();

    assert(existingReserved.length >= 2, 'Existing pending order reservations remain intact');
    assert(existingSold.length >= 2, 'Existing sold vault items remain intact');
    assert(existingReserved.every(r => r.allocated_to_order_id !== null), 'Every reserved item has its allocated order ID');
    assert(existingSold.every(s => s.allocated_to_order_id !== null), 'Every sold item has its allocated order ID');

  } catch (err) {
    console.error('Unexpected test suite error:', err);
    failed++;
  } finally {
    await stopServer();
  }

  console.log('\n========================================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('========================================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runRegressionSuite();
