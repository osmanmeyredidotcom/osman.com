/**
 * 30 November, VP's follow-ups: Bio back to its centred column (Bio only).
 * Source-level guards; the columns were measured in a browser at 1440 and
 * 390.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BIO_COLUMN, READING_COLUMN } from "@/components/public/BioTemplate";

const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");

describe("Bio column (VP 30-11: rollback, Bio only)", () => {
  it("is the centred 672px column of 16-11 on both Bio sections", () => {
    expect(BIO_COLUMN).toBe("mx-auto max-w-2xl");
    const about = read("src/app/(public)/about/page.tsx");
    const sections = about.match(/<BioSection[^>]*>/g) ?? [];
    expect(sections).toHaveLength(2);
    for (const s of sections) expect(s).toContain("column={BIO_COLUMN}");
  });

  it("leaves the other template pages on the full-width column", () => {
    expect(READING_COLUMN).toBe("max-w-none");
    for (const p of ["services/concerts", "services/piano-for-events", "services/music-production", "services/music-library"]) {
      expect(read(`src/app/(public)/${p}/page.tsx`)).not.toContain("BIO_COLUMN");
    }
  });

  it("keeps the lighter, smaller intro of N04-14 (Archivo 500, 28px from 640px)", () => {
    const css = read("src/app/globals.css");
    const lead = css.slice(css.indexOf(".tpl-lead {"), css.indexOf(".eyebrow {"));
    expect(lead).toContain("font-weight: 500;");
    expect(lead).toContain("font-size: 1.375rem;");
    expect(lead).toContain("font-size: 1.75rem;");
  });
});
