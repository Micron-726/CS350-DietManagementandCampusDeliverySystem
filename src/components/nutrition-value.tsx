import { showNutrition, type NutritionSource } from "@/lib/menu";
import { cn } from "@/lib/utils";
import { T } from "@/components/i18n/t";

export function NutritionValue({ value, unit, source }: { value: number | null; unit: string; source: NutritionSource }) {
  return <span className={cn("tabular-nums", value === null && "text-muted-foreground")}><T>{showNutrition(value, unit, source)}</T></span>;
}
