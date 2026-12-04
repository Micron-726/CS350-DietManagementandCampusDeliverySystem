"use client";

import { startTransition, useActionState, useState } from "react";
import { ConfirmDialog } from "@/components/diet/confirm-dialog";
import { T } from "@/components/i18n/t";
import { ErrorMessage } from "@/components/page-ui";
import { Button } from "@/components/ui/button";
import { cancelOrder } from "./actions";

export function CancelOrderForm({ orderId }: { orderId: string }) {
  const [open, setOpen] = useState(false);
  const [error, cancel, pending] = useActionState(() => cancelOrder(orderId), null);

  return (
    <div className="flex flex-col items-start gap-2">
      <Button type="button" variant="outline" size="sm" disabled={pending} onClick={() => setOpen(true)}>
        <T>{pending ? "처리 중…" : "주문 취소"}</T>
      </Button>
      <ConfirmDialog open={open} title="이 주문을 취소하시겠어요?" confirmLabel="주문 취소"
        onCancel={() => setOpen(false)} onConfirm={() => {
          setOpen(false);
          startTransition(() => cancel());
        }} />
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </div>
  );
}
