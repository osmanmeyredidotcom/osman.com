/**
 * 30 November, VP's follow-ups: Bio back to its centred column (Bio only);
 * the June's Night date on the tagline's line. Source-level guards; the
 * layouts were measured in a browser (June's Night from 1024 to 2560px,
 * Bio at 1440 and 390).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BIO_COLUMN, READING_COLUMN } from "@/components/public/BioTemplate";

const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");

describe("June’s Night date on the tagline's line (VP 30-11)", () => {
  const source = read("src/components/public/JunesNight.tsx");

  it("starts the date block in the tagline's row from lg, on the tagline's baseline", () => {
    expect(source).toContain(
      'className="jn-when mt-8 lg:col-start-2 lg:row-start-3 lg:mt-0 lg:self-start lg:pt-[calc(1rem_+_5px)]"'
    );
    expect(source).toMatch(/font-display mt-4 text-2xl leading-snug text-ink-soft sm:text-3xl lg:col-start-1 lg:row-start-3/);
    expect(source).not.toContain("lg:row-span-2");
  });
});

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
