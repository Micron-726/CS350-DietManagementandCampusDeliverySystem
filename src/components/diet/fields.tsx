import { useId, type ComponentProps, type ReactNode } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { T, tNode } from "@/components/i18n/t";
import { useT } from "@/components/i18n/use-lang";

/**
 * Form fields with a server-side error message under them (NFR-17). Same look as
 * `@/components/form-fields`, plus `error`.
 */

type Common = { label: string; hint?: ReactNode; error?: string };

function describedBy(id: string, hint: unknown, error: unknown) {
  return [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
}

export function TextField({ label, hint, error, id, placeholder, ...props }: Common & ComponentProps<typeof Input>) {
  const t = useT();
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <Field data-invalid={error ? true : undefined} data-disabled={props.disabled || undefined}>
      <FieldLabel htmlFor={inputId}><T>{label}</T></FieldLabel>
      <Input id={inputId} aria-invalid={error ? true : undefined} aria-describedby={describedBy(inputId, hint, error)}
        placeholder={placeholder && t(placeholder)} {...props} />
      {hint && <FieldDescription id={`${inputId}-hint`}>{tNode(hint)}</FieldDescription>}
      {error && <FieldError id={`${inputId}-error`}><T>{error}</T></FieldError>}
    </Field>
  );
}

export function SelectField({ label, hint, error, id, ...props }: Common & ComponentProps<typeof NativeSelect>) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <Field data-invalid={error ? true : undefined} data-disabled={props.disabled || undefined}>
      <FieldLabel htmlFor={inputId}><T>{label}</T></FieldLabel>
      <NativeSelect id={inputId} className="w-full" aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(inputId, hint, error)} {...props} />
      {hint && <FieldDescription id={`${inputId}-hint`}>{tNode(hint)}</FieldDescription>}
      {error && <FieldError id={`${inputId}-error`}><T>{error}</T></FieldError>}
    </Field>
  );
}
