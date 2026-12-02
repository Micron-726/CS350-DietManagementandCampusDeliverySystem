"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { ButtonLink } from "@/components/button-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { dayLabel } from "@/lib/diet/labels";
import { isIsoDate, shiftDate } from "@/lib/diet/meals";
import { T } from "@/components/i18n/t";
import { useT } from "@/components/i18n/use-lang";

const href = (date: string) => `/diary?date=${date}`;

/** FR-11/FR-38: move between days. Future days are not reachable. */
export function DateNav({ date, today }: { date: string; today: string }) {
  const router = useRouter();
  const t = useT();
  const isToday = date === today;
  return (
    <nav aria-label={t("날짜 이동")} className="flex flex-wrap items-center gap-2">
      <ButtonLink href={href(shiftDate(date, -1))} variant="outline" size="icon" aria-label={t("이전 날")}>
        <ChevronLeft />
      </ButtonLink>
      <label className="sr-only" htmlFor="diary-date"><T>날짜 선택</T></label>
      <Input id="diary-date" type="date" className="w-auto" value={date} max={today}
        onChange={(event) => {
          const next = event.target.value;
          if (isIsoDate(next) && next <= today) router.push(href(next));
        }} />
      {isToday ? (
        <Button variant="outline" size="icon" disabled aria-label={t("다음 날 (오늘 이후는 볼 수 없습니다)")}><ChevronRight /></Button>
      ) : (
        <ButtonLink href={href(shiftDate(date, 1))} variant="outline" size="icon" aria-label={t("다음 날")}><ChevronRight /></ButtonLink>
      )}
      {!isToday && <ButtonLink href="/diary" variant="ghost"><T>오늘로</T></ButtonLink>}
      <p className="ml-auto text-sm text-muted-foreground" aria-live="polite"><T>{`${dayLabel(date)}${isToday ? " (오늘)" : ""}`}</T></p>
    </nav>
  );
}
