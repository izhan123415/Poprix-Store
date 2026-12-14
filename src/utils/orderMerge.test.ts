import test from 'node:test';
import assert from 'node:assert/strict';
import type { Order } from '../types/store';
import { mergeOrdersList } from './orderMerge';

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: overrides.id || 'ord_1',
    orderNumber: overrides.orderNumber || 'AVR-1001',
    createdAt: overrides.createdAt || '2026-12-01T10:00:00.000Z',
    customer: overrides.customer || {
      fullName: 'Test Customer',
      email: 'customer@example.com',
      phone: '',
      address: 'House 10, Street 4',
      city: 'Islamabad',
      postalCode: '44000',
      country: 'Pakistan',
    },
    items: overrides.items || [],
    subtotal: 5490,
    shippingFee: 0,
    discountAmount: 0,
    total: 5490,
    totalCost: 2150,
    grossProfit: 3340,
    paymentMethod: 'cod',
    paymentStatus: 'pending_cod',
    fulfillmentStatus: overrides.fulfillmentStatus || 'processing',
    emailDelivery: overrides.emailDelivery,
  };
}

test('mergeOrdersList merges cloud orders missing from ephemeral server seed data and sorts newest first', () => {
  const seedOld = makeOrder({
    id: 'ord_1002',
    orderNumber: 'AVR-1041',
    createdAt: '2026-12-01T19:05:00.000Z',
  });
  const seedNew = makeOrder({
    id: 'ord_1001',
    orderNumber: 'AVR-1042',
    createdAt: '2026-12-02T14:22:00.000Z',
  });
  const liveCloudOrder = makeOrder({
    id: 'ord_live_9001',
    orderNumber: 'AVR-1045',
    createdAt: '2026-12-10T09:30:00.000Z',
    customer: {
      fullName: 'Zara Khan',
      email: 'zara@example.com',
      phone: '',
      address: 'Block 4, Clifton',
      city: 'Karachi',
      postalCode: '75600',
      country: 'Pakistan',
    },
  });

  const merged = mergeOrdersList([seedOld, seedNew], [liveCloudOrder]);
  assert.equal(merged.length, 3);
  assert.deepEqual(
    merged.map((o) => o.id),
    ['ord_live_9001', 'ord_1001', 'ord_1002']
  );
});

test('mergeOrdersList never collapses distinct orders by orderNumber when ephemeral lambdas collide', () => {
  const serverLambdaOrder = makeOrder({
    id: 'ord_1700000001_111',
    orderNumber: 'AVR-1045',
    createdAt: '2026-12-11T10:00:00.000Z',
  });
  const cloudLambdaOrder = makeOrder({
    id: 'ord_1700000099_777',
    orderNumber: 'AVR-1045',
    createdAt: '2026-12-11T11:00:00.000Z',
  });

  const merged = mergeOrdersList([serverLambdaOrder], [cloudLambdaOrder]);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].id, 'ord_1700000099_777');
  assert.equal(merged[1].id, 'ord_1700000001_111');
});

test('mergeOrdersList preserves successful emailDelivery metadata while applying latest cloud status', () => {
  const serverCopy = makeOrder({
    id: 'ord_same_1',
    orderNumber: 'AVR-2026',
    createdAt: '2026-12-12T08:00:00.000Z',
    fulfillmentStatus: 'processing',
    emailDelivery: {
      configured: true,
      provider: 'smtp',
      ownerEmail: 'avorclo252@gmail.com',
      customerEmailSent: true,
      ownerEmailSent: true,
    },
  });
  const cloudCopy = makeOrder({
    id: 'ord_same_1',
    orderNumber: 'AVR-2026',
    createdAt: '2026-12-12T08:00:00.000Z',
    fulfillmentStatus: 'delivered',
    emailDelivery: undefined,
  });

  const merged = mergeOrdersList([serverCopy], [cloudCopy]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].fulfillmentStatus, 'delivered');
  assert.equal(merged[0].emailDelivery?.customerEmailSent, true);
  assert.equal(merged[0].emailDelivery?.ownerEmailSent, true);
});
