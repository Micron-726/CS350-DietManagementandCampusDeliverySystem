import type { ReactNode } from "react";
import { hasHangul, translate } from "@/lib/i18n/translate";

/**
 * Shows Korean or English text depending on the language switch. Works in server and client
 * components, and in static parts of a page: both versions are rendered and CSS hides one
 * (`[data-l]` rules in globals.css, driven by `html[data-lang]`). So no cookie read, no flash.
 *
 *   <T>저장</T>                                   // English from the dictionary
 *   <T en={`${n} entries`}>{`기록 ${n}건`}</T>    // text with values: give the English yourself
 *   <T>{state.error}</T>                          // any Korean string, e.g. from a server action
 *
 * Non-text children (numbers, null, elements) are rendered as they are.
 */
export function T({ children, en }: { children?: ReactNode; en?: string }) {
  if (typeof children !== "string" || (en === undefined && !hasHangul(children))) return <>{children}</>;
  return (
    <>
      <span data-l="ko">{children}</span>
      <span data-l="en">{en ?? translate(children)}</span>
    </>
  );
}

/** For string props that may also be elements: translate when it is a string. */
export function tNode(value: ReactNode): ReactNode {
  return typeof value === "string" ? <T>{value}</T> : value;
}
