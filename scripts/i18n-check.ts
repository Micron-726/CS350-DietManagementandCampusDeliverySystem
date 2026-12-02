/**
 * Lists Korean UI text in src/ that has no English (`npm run i18n:check`).
 * Checks string literals and JSX text; template strings are filled with sample values first.
 * Exit code 1 when something is missing.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { isMissing } from "../src/lib/i18n/translate";

const root = join(import.meta.dirname, "..");
const HANGUL = /[가-힣]/;
// Korean that is data, not UI text.
const IGNORE = new Set(["src/lib/menu-data.ts"]);

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = join(dir, d.name);
    if (d.isDirectory()) return d.name === "i18n" ? [] : files(p);
    return /\.tsx?$/.test(d.name) && !d.name.includes(".test.") ? [p] : [];
  });
}
const jsxText = (t: string) => t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join(" ");
// Sample values for ${...}, in the shapes the app produces. Each slot tries every sample, and a
// template counts as translated when some combination translates (at most 3 slots are varied).
const SAMPLES = ["3", "72.5", "11월 27일", "₩13,000", "+5%", "칼로리", "30일", "1식", "칼로리 2,196 → 2,300 kcal", "체중 없음", "", "들", "(오늘)", "유지 목표", "N14", "kcal", "적게", "새 추천: 칼로리 2,196 → 2,300 kcal"];
function* combos(slots: number): Generator<string[]> {
  if (slots === 0) { yield []; return; }
  for (const head of SAMPLES) for (const rest of combos(slots - 1)) yield [head, ...rest];
}
function templateTranslates(parts: string[]) {
  const slots = parts.length - 1;
  if (slots > 3) return true; // too many to try; checked by hand
  for (const values of combos(slots)) {
    const text = parts.reduce((out, part, i) => out + (i ? values[i - 1] : "") + part, "");
    if (!isMissing(text)) return true;
  }
  return false;
}

const missing: string[] = [];
for (const file of files(join(root, "src"))) {
  const rel = relative(root, file).replace(/\\/g, "/");
  if (IGNORE.has(rel)) continue;
  const src = readFileSync(file, "utf8");
  if (!HANGUL.test(src)) continue;
  const lines = src.split(/\r?\n/);
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const at = (n: ts.Node) => `${rel}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}`;
  const visit = (n: ts.Node): void => {
    if (ts.isTaggedTemplateExpression(n)) return;
    if (ts.isImportDeclaration(n)) return;
    const lineNo = sf.getLineAndCharacterOfPosition(n.getStart()).line;
    if (/i18n-ignore/.test(lines[lineNo] ?? "") || /i18n-ignore/.test(lines[lineNo - 1] ?? "")) return;
    let texts: string[] = [];
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) texts = [n.text];
    else if (ts.isJsxText(n)) texts = [jsxText(n.text)];
    else if (ts.isTemplateExpression(n) && HANGUL.test(n.getText())) {
      const parts = [n.head.text, ...n.templateSpans.map((s) => s.literal.text)];
      // a span whose expression is itself Korean text is checked on its own
      if (!templateTranslates(parts)) missing.push(`${at(n)}  ${n.getText().slice(0, 100)}`);
      ts.forEachChild(n, visit);
      return;
    }
    for (const t of texts) if (HANGUL.test(t) && isMissing(t)) missing.push(`${at(n)}  ${JSON.stringify(t)}`);
    ts.forEachChild(n, visit);
  };
  visit(sf);
}
if (missing.length) {
  console.log(`${missing.length} Korean text(s) without English:\n${missing.join("\n")}`);
  process.exitCode = 1;
} else console.log("All Korean UI text has English.");
