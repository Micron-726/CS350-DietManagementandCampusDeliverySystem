import "server-only";
import type { SQL } from "drizzle-orm";
import { after } from "next/server";
import { db } from "@/db";
import { advanceAutomaticDeliveries, nextAutomaticDeliveryAt } from "@/lib/automatic-delivery";

export async function loadOrders(where: SQL) {
  const history = await db.query.orders.findMany({
    where,
    orderBy: (order, { desc }) => [desc(order.createdAt), desc(order.id)],
    with: {
      restaurant: { columns: { name: true } },
      items: true,
      delivery: true,
      payments: { orderBy: (payment, { desc }) => [desc(payment.createdAt), desc(payment.id)], limit: 1 },
      events: { orderBy: (event, { asc }) => [asc(event.occurredAt), asc(event.id)] },
    },
  });
  const now = Date.now();
  const overdue = history.flatMap((order) => {
    const dueAt = nextAutomaticDeliveryAt(order);
    return dueAt !== null && dueAt <= now ? [order.id] : [];
  });
  // Catch up any scheduled steps interrupted by a server restart.
  if (overdue.length) after(() => advanceAutomaticDeliveries(overdue));
  return history;
}

export type OrderDetails = Awaited<ReturnType<typeof loadOrders>>[number];
