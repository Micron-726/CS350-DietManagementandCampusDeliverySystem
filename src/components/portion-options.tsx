"use client";

import { T } from "@/components/i18n/t";
import { Badge } from "@/components/ui/badge";
import { Field } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export function PortionOptions({ name, levels, index, onChange }: {
  name: string;
  levels: readonly { label: string }[];
  index: number;
  onChange: (index: number) => void;
}) {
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
    </Field>
  );
}
