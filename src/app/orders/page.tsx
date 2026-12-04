import { eq } from "drizzle-orm";
import { ClipboardList } from "lucide-react";
import { connection } from "next/server";
import { Suspense } from "react";
import { ButtonLink } from "@/components/button-link";
import { AddOrderToLog } from "@/components/diet/add-order-to-log";
import { OrderCard } from "@/components/order-card";
import { OrderStatusRefresh } from "@/components/order-status-refresh";
import { ContentEmpty, PageHeading, PageLoading, PageMain } from "@/components/page-ui";
import { orders } from "@/db/schema";
import { requireAccount } from "@/lib/auth";
import { nextAutomaticDeliveryAt } from "@/lib/automatic-delivery";
import { loadOrders } from "@/lib/order-data";
import { dietClient } from "@/lib/diet/data";
import { orderLogDates } from "@/lib/diet/order-data";
import { canCancelDemoOrder } from "@/lib/order-status";
import { T } from "@/components/i18n/t";
import { CancelOrderForm } from "./cancel-order-form";

export default function Page() {
  return (
    <PageMain className="max-w-4xl">
      <PageHeading title="내 주문" description="주문, 결제, 배달 상태를 확인하세요." />
      <Suspense fallback={<PageLoading />}><CustomerOrders /></Suspense>
    </PageMain>
  );
}

async function CustomerOrders() {
  await connection();
  const account = await requireAccount("customer");
  const history = await loadOrders(eq(orders.userId, account.id));
  const hasActiveOrder = history.some(({ status }) => status === "pending" || status === "submitted" || status === "confirmed");
  const hasAutomaticDelivery = history.some((order) => nextAutomaticDeliveryAt(order) !== null);
  // Part B (FR-15): confirmed/completed orders can be added to the food log.
  const logDates = await orderLogDates(await dietClient(), account.id, history);

  return history.length ? (
    <section aria-labelledby="order-history" className="flex flex-col gap-4">
      <h2 id="order-history" className="sr-only"><T>주문 내역</T></h2>
      {hasActiveOrder && <OrderStatusRefresh intervalMs={hasAutomaticDelivery ? 1_000 : 2_000} />}
      {history.map((order) => (
        <OrderCard key={order.id} order={order}>
          {logDates.has(order.id) && <AddOrderToLog orderId={order.id} loggedDate={logDates.get(order.id) ?? null} />}
          {canCancelDemoOrder(order.status, order.payments[0], order.delivery) && <CancelOrderForm orderId={order.id} />}
        </OrderCard>
      ))}
    </section>
  ) : (
    <ContentEmpty icon={ClipboardList} title="주문 내역이 없습니다.">
      <ButtonLink href="/restaurants"><T>교내 식당 보기</T></ButtonLink>
    </ContentEmpty>
  );
}
