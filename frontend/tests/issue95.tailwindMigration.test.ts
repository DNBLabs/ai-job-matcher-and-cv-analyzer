import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const FRONTEND_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const FRONTEND_SRC = path.join(FRONTEND_ROOT, "src");
const LEGACY_APP_STYLESHEET = `App${".css"}`;

const SOURCE_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".css",
  ".html",
  ".json",
  ".md",
]);

function collectAppCssReferences(dir: string): string[] {
  const matches: string[] = [];

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "dist") continue;
      matches.push(...collectAppCssReferences(fullPath));
      continue;
    }

    const extension = path.extname(entry.name);
    if (!SOURCE_EXTENSIONS.has(extension)) continue;

    const contents = readFileSync(fullPath, "utf-8");
    if (contents.includes(LEGACY_APP_STYLESHEET)) {
      matches.push(path.relative(FRONTEND_SRC, fullPath));
    }
  }

  return matches.sort();
}

describe("issue95 tailwind migration", () => {
  it("test_frontendSrc_searchAppCss_fileAbsentAndNoReferences", () => {
    expect(existsSync(path.join(FRONTEND_SRC, LEGACY_APP_STYLESHEET))).toBe(false);
    expect(collectAppCssReferences(FRONTEND_SRC)).toEqual([]);
  });
});
