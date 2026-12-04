"use server";

import { and, eq, not } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { deliveries, orders, payments, restaurants } from "@/db/schema";
import { requireAccount } from "@/lib/auth";
import { hasAutomaticDeliveryApproval } from "@/lib/automatic-delivery";
import { applyDemoDeliveryTransition, applyDemoOrderDecision } from "@/lib/demo-order";
import { isUuid } from "@/lib/menu";
import { demoPaymentMethod, orderActions, type Transition } from "@/lib/order-status";

export async function updateOrder(orderId: string, _: string | null, form: FormData) {
  const account = await requireAccount("restaurant");
  const transition = form.get("transition") as Transition;
  if (!isUuid(orderId)) return "주문 정보를 확인해 주세요.";

  const changed = await db.transaction(async (tx) => {
    const [order] = await tx.select({ status: orders.status, fulfillment: orders.fulfillmentType }).from(orders).innerJoin(restaurants, eq(orders.restaurantId, restaurants.id))
      .where(and(eq(orders.id, orderId), eq(restaurants.ownerId, account.id), not(hasAutomaticDeliveryApproval())))
      .for("update", { of: orders });
    if (!order) return false;
    const [delivery] = await tx.select().from(deliveries).where(eq(deliveries.orderId, orderId));
    const [payment] = await tx.select().from(payments).where(and(eq(payments.orderId, orderId), eq(payments.method, demoPaymentMethod)));
    if (!payment || !delivery || !orderActions(order.status, delivery.status, order.fulfillment).includes(transition)) return false;

    if (transition === "accept" || transition === "reject") {
      if (payment.status !== "authorized") return false;
      await applyDemoOrderDecision(tx, orderId, payment.id, transition);
      return true;
    }

    await applyDemoDeliveryTransition(tx, orderId, transition);
    return true;
  });

  revalidatePath("/store/orders");
  revalidatePath("/orders");
  return changed ? null : "처리할 수 없는 주문입니다. 현재 주문 상태를 확인해 주세요.";
}
