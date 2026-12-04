import "server-only";
import { eq } from "drizzle-orm";
import type { db } from "@/db";
import { deliveries, orderEvents, orders, payments } from "@/db/schema";
import type { Transition } from "@/lib/order-status";

type OrderTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

const decisions = {
  accept: { order: "confirmed", payment: "paid", delivery: "preparing" },
  reject: { order: "failed", payment: "cancelled", delivery: "cancelled" },
  cancel: { order: "cancelled", payment: "cancelled", delivery: "cancelled" },
} as const;
type Decision = keyof typeof decisions;

export function demoOrderDecision(orderId: string, decision: Decision, now: Date, source = "system") {
  const status = decisions[decision];
  const order: Pick<typeof orders.$inferInsert, "status" | "confirmedAt" | "providerOrderId" | "failureReason"> = {
    status: status.order,
  };
  if (decision === "accept") {
    order.confirmedAt = now;
    order.providerOrderId = `DEMO-${orderId}`;
  } else if (decision === "reject") {
    order.failureReason = "가게에서 주문을 거절했습니다.";
  }
  const events: (typeof orderEvents.$inferInsert)[] = [
    { orderId, kind: "order", status: status.order, source },
    { orderId, kind: "payment", status: status.payment, source },
    { orderId, kind: "delivery", status: status.delivery, source },
  ];
  return {
    order,
    payment: { status: status.payment, paidAt: decision === "accept" ? now : null },
    delivery: { status: status.delivery, deliveredAt: null },
    events,
  };
}

/** Caller has locked the order row and checked that it is waiting for a decision. */
export async function applyDemoOrderDecision(tx: OrderTransaction, orderId: string, paymentId: string, decision: Decision) {
  const { order, payment, delivery, events } = demoOrderDecision(orderId, decision, new Date());
  await tx.update(orders).set(order).where(eq(orders.id, orderId));
  await tx.update(payments).set(payment).where(eq(payments.id, paymentId));
  await tx.update(deliveries).set(delivery).where(eq(deliveries.orderId, orderId));
  await tx.insert(orderEvents).values(events);
}

const deliveryStatuses = { dispatch: "in_transit", ready: "ready_for_pickup", complete: "delivered" } as const;

/** Caller has locked the order row and checked that this delivery step is allowed. */
export async function applyDemoDeliveryTransition(
  tx: OrderTransaction,
  orderId: string,
  transition: Exclude<Transition, Decision>,
  occurredAt = new Date(),
  source = "system",
) {
  const status = deliveryStatuses[transition];
  const events: (typeof orderEvents.$inferInsert)[] = [];
  if (transition === "complete") {
    await tx.update(orders).set({ status: "completed" }).where(eq(orders.id, orderId));
    events.push({ orderId, kind: "order", status: "completed", source, occurredAt });
  }
  await tx.update(deliveries).set({ status, deliveredAt: transition === "complete" ? occurredAt : null })
    .where(eq(deliveries.orderId, orderId));
  events.push({ orderId, kind: "delivery", status, source, occurredAt });
  await tx.insert(orderEvents).values(events);
}
