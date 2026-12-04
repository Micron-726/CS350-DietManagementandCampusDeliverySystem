"use client";

import { T } from "@/components/i18n/t";
import { Badge } from "@/components/ui/badge";
import { Field } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { MenuLevel } from "@/lib/menu";

type PortionLevel = Pick<MenuLevel, "label" | "isDefault" | "priceDeltaKrw" | "kcalDelta" | "proteinDeltaG">;

const priceDelta = new Intl.NumberFormat("ko-KR", { style: "currency", currency: "KRW", signDisplay: "exceptZero" });
const nutrientDelta = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 1, signDisplay: "exceptZero" });

export function PortionOptions({ name, levels, index, onChange }: {
  name: string;
  levels: readonly PortionLevel[];
  index: number;
  onChange: (index: number) => void;
}) {
  const base = levels.find((level) => level.isDefault) ?? levels[0];
  const selected = levels[index] ?? base;
  const showChanges = selected && selected !== base &&
    (selected.priceDeltaKrw !== 0 || selected.kcalDelta !== 0 || selected.proteinDeltaG !== 0);

  return (
    <Field>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="font-medium">{name}</span>
        {levels.length === 1 && <Badge variant="secondary"><T>{levels[0].label}</T></Badge>}
      </div>
      {levels.length > 1 && (
        <ToggleGroup aria-label={name} variant="outline" size="sm" className="w-full flex-wrap"
          value={[String(index)]} onValueChange={([value]) => { if (value !== undefined) onChange(Number(value)); }}>
          {levels.map(({ label }, levelIndex) => (
            <ToggleGroupItem key={levelIndex} value={String(levelIndex)} type="button"
              className="h-auto min-h-9 max-w-full whitespace-normal aria-pressed:bg-primary aria-pressed:text-primary-foreground">
              <T>{label}</T>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      {showChanges && (
        <div aria-live="polite" className="flex flex-col gap-1.5 rounded-lg bg-muted px-3 py-2 text-sm">
          <p className="text-xs text-muted-foreground"><T>기본 메뉴 대비</T></p>
          <dl className="flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
            <div className="flex gap-1.5">
              <dt className="text-muted-foreground"><T>가격</T></dt>
              <dd className="font-medium">{priceDelta.format(selected.priceDeltaKrw)}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-muted-foreground"><T>칼로리</T></dt>
              <dd className="font-medium"><T>{selected.kcalDelta === null ? "정보 없음" : `${nutrientDelta.format(selected.kcalDelta)} kcal`}</T></dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-muted-foreground"><T>단백질</T></dt>
              <dd className="font-medium"><T>{selected.proteinDeltaG === null ? "정보 없음" : `${nutrientDelta.format(selected.proteinDeltaG)} g`}</T></dd>
            </div>
          </dl>
        </div>
      )}
    </Field>
  );
}
