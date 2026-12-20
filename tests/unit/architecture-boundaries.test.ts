import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT_DIR = resolve(import.meta.dirname, "../..");
const SRC_DIR = join(ROOT_DIR, "src");

const SERVER_ONLY_EXEMPT_FILES = new Set([
  "src/server/db/contract.d.ts",
]);

const collectSourceFiles = (dir: string): string[] => {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      results.push(...collectSourceFiles(fullPath));
    } else if (/\.(ts|tsx|mts|cts)$/.test(entry)) {
      results.push(fullPath);
    }
  }
  return results;
};

const toPosixRel = (filePath: string): string =>
  relative(ROOT_DIR, filePath).replaceAll("\\", "/");

// Matches static import/export statements referencing "@/server/...".
const SERVER_IMPORT_RE =
  /^\s*(?:import|export)\s+(type\s+)?[\s\S]*?from\s+["'](@\/server\/[^"']+)["']/gm;

describe("architecture boundaries (contributor guardrails)", () => {
  it("forbids runtime @/server/* imports from src/features/ and src/shared/ (except type-only imports and Server Actions)", () => {
    const clientFacingDirs = [
      join(SRC_DIR, "features"),
      join(SRC_DIR, "shared"),
    ];
    const violations: string[] = [];

    for (const dir of clientFacingDirs) {
      for (const file of collectSourceFiles(dir)) {
        const rel = toPosixRel(file);
        const content = readFileSync(file, "utf8");

        for (const match of content.matchAll(SERVER_IMPORT_RE)) {
          const isTypeOnly = Boolean(match[1]);
          const specifier = match[2] ?? "";

          if (isTypeOnly) {
            continue;
          }
          // Next.js Server Actions ("use server") are compiled as client-safe RPC stubs.
          if (specifier.startsWith("@/server/actions/")) {
            continue;
          }

          violations.push(`${rel} imports runtime module "${specifier}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('requires every TypeScript file in src/server/ to declare `import "server-only"` or `"use server"`', () => {
    const serverFiles = collectSourceFiles(join(SRC_DIR, "server"));
    const violations: string[] = [];

    for (const file of serverFiles) {
      const rel = toPosixRel(file);
      if (SERVER_ONLY_EXEMPT_FILES.has(rel)) {
        continue;
      }

      const content = readFileSync(file, "utf8");
      const hasServerOnly = /^\s*import\s+["']server-only["'];?/m.test(content);
      const hasUseServer = /^\s*["']use server["'];?/m.test(content);

      if (!hasServerOnly && !hasUseServer) {
        violations.push(rel);
      }
    }

    expect(violations).toEqual([]);
  });

  it("forbids fragile `as unknown as` casts in src/server/repositories/", () => {
    const repoFiles = collectSourceFiles(join(SRC_DIR, "server", "repositories"));
    const violations: string[] = [];

    for (const file of repoFiles) {
      const rel = toPosixRel(file);
      const content = readFileSync(file, "utf8");
      if (/\bas\s+unknown\s+as\b/.test(content)) {
        violations.push(rel);
      }
    }

    expect(violations).toEqual([]);
  });
});
