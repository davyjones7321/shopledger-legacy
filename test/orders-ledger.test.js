const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');
const inventory = require('../lib/inventory');

test('orders are sorted newest first by calendar date', function () {
  const db = { orders: [
    { id: 1004, date: '30/01/2022' },
    { id: 1001, date: '28/12/2021' },
    { id: 1008, date: '15/03/2022' }
  ] };

  assert.deepEqual(orders.list(db).map(function (order) { return order.id; }), [1008, 1004, 1001]);
});

test('date keys sort chronologically and accept both supported formats', function () {
  assert.equal(dates.normalizeDateKey('15/03/2022'), '2022-03-15');
  assert.equal(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
});

test('order date range filters are inclusive and chronological', function () {
  const db = { orders: [
    { id: 1, date: '14/03/2022' },
    { id: 2, date: '15/03/2022' },
    { id: 3, date: '30/03/2022' },
    { id: 4, date: '01/04/2022' }
  ] };

  assert.deepEqual(orders.list(db, { from: '2022-03-15', to: '30/03/2022' })
    .map(function (order) { return order.id; }), [3, 2]);
});

test('settlement amount supplied as a request string updates Khata totals numerically', function () {
  const db = {
    customers: [{ id: 7, name: 'Meera Joshi', openingBalance: 0, totalBilled: 2432.01, totalSettled: 1200 }],
    nextSettlementId: 1
  };

  const result = ledger.recordSettlement(db, 7, '500', 'upi');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('cancelling a pending order restores its items to physical stock', function () {
  const db = {
    products: [
      { id: 6, stock: 0, reserved: 0 },
      { id: 11, stock: 3, reserved: 3 }
    ],
    orders: [{
      id: 1007,
      status: 'pending',
      paymentMode: 'cash',
      items: [{ id: 6, qty: 1 }, { id: 11, qty: 1 }]
    }]
  };

  const result = orders.cancel(db, 1007, 'Customer cancelled');

  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.equal(db.products[0].stock, 1);
  assert.equal(db.products[1].stock, 4);
  assert.equal(inventory.getSellableStock(db.products[1]), 1);
});
