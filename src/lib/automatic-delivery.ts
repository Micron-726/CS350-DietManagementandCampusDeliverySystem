import "server-only";
import { setTimeout as wait } from "node:timers/promises";
import { and, asc, eq, exists, inArray, lte } from "drizzle-orm";
import { db } from "@/db";
import { deliveries, orderEvents, orders } from "@/db/schema";
import { applyDemoDeliveryTransition } from "@/lib/demo-order";

export const automaticDeliverySource = "demo_auto_delivery";
const deliveryStepMs = 4_000;

type DeliveryProgress = Pick<typeof orders.$inferSelect, "status" | "confirmedAt" | "fulfillmentType"> & {
  delivery: Pick<typeof deliveries.$inferSelect, "status"> | null;
  events: Pick<typeof orderEvents.$inferSelect, "kind" | "status" | "source">[];
};

export function nextAutomaticDeliveryAt(order: DeliveryProgress) {
  if (order.status !== "confirmed" || order.fulfillmentType !== "delivery" || !order.confirmedAt ||
      !order.events.some(({ kind, status, source }) => kind === "order" && status === "confirmed" && source === automaticDeliverySource)) {
    return null;
  }
  if (order.delivery?.status === "preparing") return order.confirmedAt.getTime() + deliveryStepMs;
  if (order.delivery?.status === "in_transit") return order.confirmedAt.getTime() + 2 * deliveryStepMs;
  return null;
}

export function hasAutomaticDeliveryApproval() {
  return exists(db.select({ id: orderEvents.id }).from(orderEvents).where(and(
    eq(orderEvents.orderId, orders.id), eq(orderEvents.kind, "order"),
    eq(orderEvents.status, "confirmed"), eq(orderEvents.source, automaticDeliverySource),
  )));
}

export async function advanceAutomaticDeliveries(orderIds: string[]) {
  if (!orderIds.length) return;
  const now = Date.now();
  await db.transaction(async (tx) => {
    const confirmed = await tx.select({ id: orders.id, confirmedAt: orders.confirmedAt }).from(orders)
      .where(and(inArray(orders.id, orderIds), eq(orders.status, "confirmed"), eq(orders.fulfillmentType, "delivery"),
        lte(orders.confirmedAt, new Date(now - deliveryStepMs)), hasAutomaticDeliveryApproval()))
      .orderBy(asc(orders.id)).for("update");
    if (!confirmed.length) return;

    // Read delivery status after locking so overlapping requests cannot record the same step twice.
    const rows = await tx.select({ id: deliveries.orderId, status: deliveries.status }).from(deliveries)
      .where(inArray(deliveries.orderId, confirmed.map(({ id }) => id)));
    const statuses = new Map(rows.map(({ id, status }) => [id, status]));
    for (const { id, confirmedAt } of confirmed) {
      const status = statuses.get(id);
      if (!confirmedAt || (status !== "preparing" && status !== "in_transit")) continue;

      const dispatchedAt = confirmedAt.getTime() + deliveryStepMs;
      const deliveredAt = dispatchedAt + deliveryStepMs;
      if (status === "preparing") {
        await applyDemoDeliveryTransition(tx, id, "dispatch", new Date(dispatchedAt), automaticDeliverySource);
      }
      if (now >= deliveredAt) {
        await applyDemoDeliveryTransition(tx, id, "complete", new Date(deliveredAt), automaticDeliverySource);
      }
    }
  });
}

export async function runAutomaticDelivery(orderIds: string[], confirmedAt: Date) {
  for (const delay of [deliveryStepMs, 2 * deliveryStepMs]) {
    await wait(Math.max(0, confirmedAt.getTime() + delay - Date.now()));
    await advanceAutomaticDeliveries(orderIds);
  }
}
