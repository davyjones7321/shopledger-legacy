const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');

test('a sale can consume the final sellable unit', function () {
  const products = [{ id: 6, name: 'A2 Gir Cow Ghee 500ml', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 6, qty: 1 }]), { ok: true });
});

test('a sale can consume all unreserved units while preserving reservations', function () {
  const products = [{ id: 11, name: 'Byadgi Chilli Powder', stock: 4, reserved: 3 }];

  assert.deepEqual(inventory.check(products, [{ id: 11, qty: 1 }]), { ok: true });
});

test('a sale is rejected when quantity exceeds sellable stock', function () {
  const products = [{ id: 6, name: 'A2 Gir Cow Ghee 500ml', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 6, qty: 2 }]), {
    ok: false,
    msg: 'A2 Gir Cow Ghee 500ml is out of stock (1 sellable available)'
  });
});
