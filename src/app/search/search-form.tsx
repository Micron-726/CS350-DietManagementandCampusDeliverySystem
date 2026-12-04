"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { useT } from "@/components/i18n/use-lang";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Priority } from "@/lib/ranking";
import LocationButton from "./locationbutton";
import { T } from "@/components/i18n/t";

export type SearchDefaults = {
  kcal?: number;
  protein?: number;
  price?: number;
  distance?: number;
  priority: Priority;
  /** Where the kcal/protein defaults came from, shown under the targets. */
  note?: string;
};

const priorities: { value: Priority; label: string }[] = [
  { value: "balanced", label: "균형" },
  { value: "calories", label: "칼로리" },
  { value: "protein", label: "단백질" },
  { value: "price", label: "가격" },
  { value: "distance", label: "거리" },
];

/**
 * Search form (IR-03). Submits a plain GET to /search/results; the field names are the ones the
 * results page reads (kcal, protein, price, distance, lat, lng, priority).
 */
export function SearchForm({ defaults }: { defaults: SearchDefaults }) {
  const [priority, setPriority] = useState<Priority>(defaults.priority);

  return (
    <form action="/search/results" method="get" className="grid items-start gap-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <Card>
        <CardHeader>
          <CardTitle><h2><T>목표</T></h2></CardTitle>
          <CardDescription><T>칼로리나 단백질 중 하나만 적어도 됩니다. 비슷한 메뉴까지 찾아 드립니다.</T></CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <NumberField id="kcal" label="칼로리" unit="kcal" step={10} sliderMax={2000} defaultValue={defaults.kcal} />
            <NumberField id="protein" label="단백질" unit="g" step={1} sliderMax={150} defaultValue={defaults.protein} />
            {defaults.note && <FieldDescription><T>{defaults.note}</T></FieldDescription>}
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle><h2><T>조건</T></h2></CardTitle>
          <CardDescription><T>비워 두면 제한하지 않습니다.</T></CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <NumberField id="price" label="최대 가격" unit="원" step={500} sliderMax={30000} defaultValue={defaults.price} />
            <Field>
              <NumberField id="distance" label="최대 거리" unit="m" step={100} sliderMax={5000} defaultValue={defaults.distance} />
              <LocationButton />
            </Field>
            <Field>
              <FieldLabel id="priority-label"><T>가장 중요한 것</T></FieldLabel>
              <input type="hidden" name="priority" value={priority} />
              <ToggleGroup aria-labelledby="priority-label" variant="outline" spacing={0} className="w-full"
                value={[priority]}
                onValueChange={(value) => { if (value[0]) setPriority(value[0] as Priority); }}>
                {priorities.map((option) => (
                  <ToggleGroupItem key={option.value} value={option.value} className="flex-1 aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                    <T>{option.label}</T>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <FieldDescription className="break-keep"><T>균형은 Team 12 공식 그대로, 나머지는 고른 항목을 더 중요하게 봅니다.</T></FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter>
          <Button type="submit" size="lg" className="w-full"><Search data-icon="inline-start" /><T>메뉴 찾기</T></Button>
        </CardFooter>
      </Card>
    </form>
  );
}

function NumberField({ id, label, unit, step, sliderMax, defaultValue }: {
  id: string; label: string; unit: string; step: number; sliderMax: number; defaultValue?: number;
}) {
  const t = useT();
  const [value, setValue] = useState(defaultValue?.toString() ?? "");
  const sliderValue = Math.max(0, Math.min(sliderMax, Math.round(Number(value) / step) * step));

  return (
    <Field>
      <FieldLabel htmlFor={id}><T>{label}</T></FieldLabel>
      <InputGroup>
        <InputGroupInput id={id} name={id} type="number" inputMode="decimal" min={0} step="any"
          value={value} onChange={(event) => setValue(event.target.value)} className="tabular-nums" />
        <InputGroupAddon align="inline-end"><InputGroupText><T>{unit}</T></InputGroupText></InputGroupAddon>
      </InputGroup>
      <Slider className="py-2" min={0} max={sliderMax} step={step} value={sliderValue} thumbLabel={t(label)}
        valueText={sliderValue === 0 ? t("미설정") : `${sliderValue} ${t(unit)}`}
        onValueChange={(next) => {
          const amount = Array.isArray(next) ? next[0] : next;
          setValue(amount === 0 ? "" : String(amount));
        }} />
    </Field>
  );
}
