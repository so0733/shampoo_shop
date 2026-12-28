const test = require('node:test');
const assert = require('node:assert/strict');
const { quote, present, transitions } = require('../checkout');
const product = { productId: 'a', salesPrice: 10000, productName: '샴푸', inventoryQuantity: 6 };
const line = { productId: 'a', price: 10000, quantity: 2 };

test('shipping is charged once, and waived at 50000', () => {
  assert.equal(quote([line, line], [product]).totalPrice, 43000);
  const result = quote([{ ...line, quantity: 5 }], [product]);
  assert.equal(result.totalPrice, 50000);
  assert.equal(result.items[0].name, product.productName);
});

test('rejects stale prices, invalid quantities and combined stock overflow', () => {
  for (const quantity of [0, -1, 1.5, '1', 11]) {
    assert.ok(quote([{ ...line, quantity }], [product]).error);
  }
  assert.ok(quote([{ ...line, price: 9000 }], [product]).error);
  assert.ok(quote([line], []).error);
  assert.ok(quote([line, line, line, line], [product]).error);
});

test('legacy and new totals include shipping exactly once', () => {
  const old = { totalPrice: 20000, shippingFee: 3000 };
  assert.equal(present(old).totalPrice, 23000);
  assert.equal(present(present(old)).totalPrice, 23000);
});

test('terminal orders cannot be cancelled again', () => {
  for (const state of ['배송완료', '취소완료']) assert.deepEqual(transitions[state], []);
  assert.deepEqual(transitions['배송중'], ['배송완료']);
});

test('order endpoint prices the authenticated order and restricts status changes', async t => {
  const express = require('express');
  const jwt = require('jsonwebtoken');
  const Order = require('../models/Order');
  const Product = require('../models/product');
  const app = express();
  app.use(express.json(), require('../routes/order'));
  const server = app.listen(0, '127.0.0.1');
  await require('node:events').once(server, 'listening');
  t.after(() => server.close());
  process.env.JWT_SECRET = 'local-test-only';
  const token = jwt.sign({ username: 'buyer', role: 0 }, process.env.JWT_SECRET);
  t.mock.method(Product, 'find', async () => [product]);
  t.mock.method(Order.prototype, 'save', async function () { await this.validate(); });
  const request = (path, method, body) => fetch('http://127.0.0.1:' + server.address().port + '/orders' + path, {
    method, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const response = await request('', 'POST', { orderInfo: {
    items: [line], username: 'ignored', customername: 'Kim', phone: '010', email: 'a@example.com',
    deliveryAddress: 'Seoul', paymentMethod: '무통장 입금'
  } });
  assert.equal(response.status, 201);
  const order = await response.json();
  assert.equal(order.username, 'buyer');
  assert.equal(order.totalPrice, 23000);
  assert.equal(order.items[0].productId, 'a');
  assert.equal((await request('', 'GET')).status, 403);
  assert.equal((await request('/1/status', 'PUT', { status: '결제완료' })).status, 403);
  t.mock.method(Order, 'findOneAndUpdate', filter => {
    assert.equal(filter.username, 'buyer');
    assert.deepEqual(filter.status.$in, ['주문접수', '결제완료', '배송준비중']);
    return { lean: async () => null };
  });
  assert.equal((await request('/1/cancel', 'PUT')).status, 409);
});
