import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT_DIR = resolve(import.meta.dirname, "../..");
const SRC_DIR = join(ROOT_DIR, "src");

const FORBIDDEN_PALETTE_RE =
  /\b(?:bg|text|border|ring|from|via|to)-(?:sky|slate|gray|neutral|stone)-\d+/g;

const HEX_CLASS_RE =
  /\b(?:bg|text|border|ring|from|via|to)-\[#[0-9a-fA-F]{3,8}\]/g;

const ZINC_CLASS_RE = /\b(?:bg|text|border|ring|from|via|to)-zinc-\d+/g;

const HEX_CLASS_ALLOWLIST = new Set([
  // Inline SVG isometric artwork uses explicit domain hex colors.
  "src/features/progress/components/workspace/dashboard/subjectIsometricArt.tsx",
  // Contains an educational "don't do bg-[#131720]" text example.
  "src/features/design-system/components/guidelines-section.tsx",
]);

// Ceiling prevents new raw zinc-* drift while allowing gradual migration to semantic tokens.
const MAX_ZINC_CLASS_OCCURRENCES = 374;

const collectUiFiles = (dir: string): string[] => {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      results.push(...collectUiFiles(fullPath));
    } else if (/\.(ts|tsx)$/.test(entry)) {
      results.push(fullPath);
    }
  }
  return results;
};

const toPosixRel = (filePath: string): string =>
  relative(ROOT_DIR, filePath).replaceAll("\\", "/");

describe("design system boundaries (contributor guardrails)", () => {
  it("forbids competing neutral palettes (slate, gray, neutral, stone) and sky-* in src/", () => {
    const violations: string[] = [];

    for (const file of collectUiFiles(SRC_DIR)) {
      const rel = toPosixRel(file);
      const content = readFileSync(file, "utf8");
      for (const match of content.matchAll(FORBIDDEN_PALETTE_RE)) {
        violations.push(`${rel}: ${match[0]}`);
      }
    }

    expect(violations).toEqual([]);
  });

  it("forbids hardcoded hex Tailwind classes outside the legacy allowlist", () => {
    const violations: string[] = [];

    for (const file of collectUiFiles(SRC_DIR)) {
      const rel = toPosixRel(file);
      if (HEX_CLASS_ALLOWLIST.has(rel)) {
        continue;
      }

      const content = readFileSync(file, "utf8");
      for (const match of content.matchAll(HEX_CLASS_RE)) {
        violations.push(`${rel}: ${match[0]}`);
      }
    }

    expect(violations).toEqual([]);
  });

  it("does not increase raw zinc-* class usage above the frozen ceiling", () => {
    let count = 0;

    for (const file of collectUiFiles(SRC_DIR)) {
      const content = readFileSync(file, "utf8");
      count += content.match(ZINC_CLASS_RE)?.length ?? 0;
    }

    expect(count).toBeLessThanOrEqual(MAX_ZINC_CLASS_OCCURRENCES);
  });
});
