import type { Order } from '../types/store';

function hasMailSuccess(order: Order): boolean {
  return Boolean(order.emailDelivery?.customerEmailSent || order.emailDelivery?.ownerEmailSent);
}

function chooseRicherOrder(serverOrder: Order, cloudOrder: Order): Order {
  const serverSent = hasMailSuccess(serverOrder);
  const cloudSent = hasMailSuccess(cloudOrder);
  const emailDelivery =
    serverSent && !cloudSent
      ? serverOrder.emailDelivery
      : cloudSent && !serverSent
      ? cloudOrder.emailDelivery
      : cloudOrder.emailDelivery || serverOrder.emailDelivery;

  return {
    ...serverOrder,
    ...cloudOrder,
    emailDelivery,
  };
}

/**
 * Merges authoritative server orders with Firestore cloud orders by unique `order.id`.
 * Never collapses distinct orders even if ephemeral serverless instances happen to reuse
 * a display orderNumber, and sorts newest-first by `createdAt`.
 */
export function mergeOrdersList(serverOrders: Order[], cloudOrders: Order[]): Order[] {
  const byId = new Map<string, Order>();

  for (const order of serverOrders) {
    if (!order || !order.id) continue;
    byId.set(order.id, order);
  }

  for (const cloudOrder of cloudOrders) {
    if (!cloudOrder || !cloudOrder.id) continue;
    const existing = byId.get(cloudOrder.id);
    if (!existing) {
      byId.set(cloudOrder.id, cloudOrder);
    } else {
      byId.set(cloudOrder.id, chooseRicherOrder(existing, cloudOrder));
    }
  }

  return Array.from(byId.values()).sort((a, b) => {
    const timeA = Date.parse(a.createdAt || '') || 0;
    const timeB = Date.parse(b.createdAt || '') || 0;
    return timeB - timeA;
  });
}
