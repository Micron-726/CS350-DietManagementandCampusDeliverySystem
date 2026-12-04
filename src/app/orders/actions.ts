"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { deliveries, orders, payments } from "@/db/schema";
import { requireAccount } from "@/lib/auth";
import { applyDemoOrderDecision } from "@/lib/demo-order";
import { isUuid } from "@/lib/menu";
import { canCancelDemoOrder, demoPaymentMethod } from "@/lib/order-status";

export async function cancelOrder(orderId: string) {
  const account = await requireAccount("customer");
  if (!isUuid(orderId)) return "주문 정보를 확인해 주세요.";

  const cancelled = await db.transaction(async (tx) => {
    const [order] = await tx.select({ status: orders.status }).from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.userId, account.id)))
      .for("update");
    if (!order) return false;
    if (order.status === "cancelled") return true;
    if (order.status !== "submitted") return false;

    const [delivery] = await tx.select().from(deliveries).where(eq(deliveries.orderId, orderId));
    const [payment] = await tx.select().from(payments)
      .where(and(eq(payments.orderId, orderId), eq(payments.method, demoPaymentMethod)));
    if (!payment || !canCancelDemoOrder(order.status, payment, delivery)) return false;

    await applyDemoOrderDecision(tx, orderId, payment.id, "cancel");
    return true;
  });

  revalidatePath("/orders");
  revalidatePath("/store/orders");
  return cancelled ? null : "취소할 수 없는 주문입니다. 현재 주문 상태를 확인해 주세요.";
}
