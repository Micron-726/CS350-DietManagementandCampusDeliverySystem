"use client";

import { useActionState, useCallback, useState } from "react";
import { NutritionValue } from "@/components/nutrition-value";
import { useDismissOutside } from "@/components/diet/use-dismiss-outside";
import { ErrorMessage } from "@/components/page-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { mealTypeLabels } from "@/lib/diet/labels";
import { timeInKorea } from "@/lib/diet/meals";
import type { OrderLine } from "@/lib/diet/order-log";
import type { MealRow } from "@/lib/diet/rows";
import { deleteMeal, type DeleteState } from "./actions";
import { MealForm } from "./meal-form";
import { T } from "@/components/i18n/t";

const text = (value: number | null) => (value === null ? "" : String(value));

export function MealItem({ meal, today, orderLines }: { meal: MealRow; today: string; orderLines?: OrderLine[] }) {
  const [editing, setEditing] = useState(false);
  const closeEditor = useCallback(() => setEditing(false), []);
  const [confirming, setConfirming] = useState(false);
  // "정말 삭제" goes back to "삭제" on any press outside it (or Esc).
  const cancelDelete = useCallback(() => setConfirming(false), []);
  const confirmRef = useDismissOutside<HTMLFormElement>(confirming, cancelDelete);
  const [deleteState, deleteAction, deleting] = useActionState<DeleteState>(() => deleteMeal(meal.id), { error: null });
  const time = timeInKorea(meal.eaten_at);

  return (
    <li>
      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-1">
            <time dateTime={meal.eaten_at} className="pt-0.5 text-sm text-muted-foreground tabular-nums">{time}</time>
            <div className="flex flex-col gap-1.5">
              <p className="flex flex-wrap items-center gap-2 font-medium">
                {meal.name}
                {meal.meal_type && <Badge variant="secondary"><T>{mealTypeLabels[meal.meal_type]}</T></Badge>}
                {meal.source === "order" && <Badge variant="outline"><T>주문</T></Badge>}
              </p>
              {orderLines?.length ? <OrderBreakdown lines={orderLines} meal={meal} /> : (
                <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
                  <span><T>칼로리</T> <NutritionValue value={meal.kcal} unit="kcal" source={meal.kcal_source} /></span>
                  <span><T>단백질</T> <NutritionValue value={meal.protein_g} unit="g" source={meal.protein_source} /></span>
                </p>
              )}
            </div>
          </div>

          {editing ? (
            <MealForm mode="edit" mealId={meal.id} today={today} onDone={closeEditor} initial={{
              name: meal.name, date: meal.log_date, time, mealType: meal.meal_type ?? "",
              kcal: text(meal.kcal), proteinG: text(meal.protein_g),
            }} />
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => { setEditing(true); setConfirming(false); }}><T>수정</T></Button>
              {confirming ? (
                <form ref={confirmRef} action={deleteAction} className="flex items-center gap-2">
                  <Button type="submit" variant="destructive" size="sm" disabled={deleting}><T>{deleting ? "삭제 중…" : "정말 삭제"}</T></Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setConfirming(false)} disabled={deleting}><T>취소</T></Button>
                </form>
              ) : (
                <Button type="button" variant="ghost" size="sm" onClick={() => setConfirming(true)}><T>삭제</T></Button>
              )}
            </div>
          )}
          {deleteState.error && <ErrorMessage>{deleteState.error}</ErrorMessage>}
        </CardContent>
      </Card>
    </li>
  );
}

/** FR-15 entry: ordered menus with per-unit values × quantity, then the entry's total (decision 2). */
function OrderBreakdown({ lines, meal }: { lines: OrderLine[]; meal: MealRow }) {
  const edited = meal.kcal_source === "user" || meal.protein_source === "user";
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <ul className="flex flex-col gap-1 border-l-2 pl-3">
        {lines.map((line) => (
          <li key={line.id} className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span>{line.name}</span>
            <span className="flex flex-wrap gap-x-3 text-muted-foreground">
              <NutritionValue value={line.kcal} unit="kcal" source={line.kcalSource} />
              <NutritionValue value={line.proteinG} unit="g" source={line.proteinSource} />
              <span className="tabular-nums">× {line.quantity}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t pt-1.5 font-medium">
        <span><T>합계</T></span>
        <span><T>칼로리</T> <NutritionValue value={meal.kcal} unit="kcal" source={meal.kcal_source} /></span>
        <span><T>단백질</T> <NutritionValue value={meal.protein_g} unit="g" source={meal.protein_source} /></span>
        {edited && <Badge variant="outline"><T>직접 수정함</T></Badge>}
      </p>
    </div>
  );
}
