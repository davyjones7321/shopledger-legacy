const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const orders = [
  { id: 1001, coupon: '', items: [
    { name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
    { name: 'Ghee', price: 200, qty: 1, hsn: '0405', gstRate: 12 }
  ] },
  { id: 1002, coupon: 'SAVE10', items: [
    { name: 'Rice', price: 400, qty: 1, hsn: '1006', gstRate: 5 },
    { name: 'Ghee', price: 200, qty: 1, hsn: '0405', gstRate: 12 }
  ] },
  { id: 1004, coupon: 'SAVE10', items: [
    { name: 'Rice', price: 1500, qty: 1, hsn: '1006', gstRate: 5 },
    { name: 'Ghee', price: 740, qty: 1, hsn: '0405', gstRate: 12 }
  ] },
  { id: 1008, coupon: '', items: [
    { name: 'Tea', price: 500, qty: 2, hsn: '0902', gstRate: 18 },
    { name: 'Coffee', price: 300, qty: 1, hsn: '0901', gstRate: 18 }
  ] }
];

for (const order of orders) {
  test('CURRENT BEHAVIOUR: invoice figures for #' + order.id + ' match checkout totals', function () {
    const expected = pricing.computeTotals(order.items, order.coupon);
    const actual = invoice.computeInvoiceFigures(order);
    assert.deepEqual(actual, {
      subtotal: expected.subtotal,
      discount: expected.discount,
      tax: expected.tax,
      cgst: expected.cgst,
      sgst: expected.sgst,
      total: expected.total,
      rows: order.items.map(function (item, index) {
        return {
          name: item.name,
          sku: '-',
          hsn: item.hsn,
          qty: item.qty,
          price: Number(item.price),
          gstPercent: expected.lines[index].gstPercent,
          line: expected.lines[index].gross,
          lineTax: expected.lines[index].tax
        };
      })
    });
    assert.equal(actual.total, expected.total);
    assert.equal(actual.tax, expected.tax);
  });
}

test('invoice shows checkout subtotal, capped coupon, GST and total for #1004', function () {
  const order = orders.find(function (candidate) { return candidate.id === 1004; });
  const actual = invoice.computeInvoiceFigures(order);
  assert.deepEqual({
    subtotal: actual.subtotal,
    discount: actual.discount,
    tax: actual.tax,
    cgst: actual.cgst,
    sgst: actual.sgst,
    total: actual.total
  }, {
    subtotal: 2240,
    discount: 150,
    tax: 152.83,
    cgst: 76.42,
    sgst: 76.41,
    total: 2242.83
  });
  assert.deepEqual(actual.rows.map(function (row) { return [row.hsn, row.gstPercent]; }), [[
    '1006', 5
  ], [
    '0405', 12
  ]]);
});
