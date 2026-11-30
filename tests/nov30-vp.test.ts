/**
 * 30 November, VP's follow-ups: the homepage hero zoomed until the artist
 * line meets the jacket; Bio back to its centred column (Bio only); the
 * June's Night date on the tagline's line. Source-level guards; the
 * layouts were measured in a browser (hero at 31 widths from 1024 to
 * 3440px, June's Night from 1024 to 2560px, Bio at 1440 and 390).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BIO_COLUMN, READING_COLUMN } from "@/components/public/BioTemplate";
import { HERO_NDSM, HERO_NDSM_WIDE, heroWideSource } from "@/data/home-hero";
import { copyDefaults } from "@/data/page-copy";

const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");

/** Width and height from a JPEG's SOF marker. */
function jpegSize(file: string): { width: number; height: number } {
  const b = readFileSync(file);
  let i = 2;
  while (i < b.length) {
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  throw new Error(`no SOF in ${file}`);
}

describe("homepage hero zoom (VP 30-11)", () => {
  const css = read("src/app/globals.css");
  const home = read("src/app/(public)/page.tsx");

  it("uses the wide NDSM crop from 1024px and only for the NDSM photograph", () => {
    expect(copyDefaults("home")["hero.image"]).toBe(HERO_NDSM);
    expect(heroWideSource(HERO_NDSM)).toBe(HERO_NDSM_WIDE.src);
    expect(heroWideSource(`https://www.osmanmeyredi.com${HERO_NDSM}`)).toBe(HERO_NDSM_WIDE.src);
    expect(heroWideSource("/images/home-hero-landscape.jpg")).toBeNull();
    expect(home).toContain('<source media="(min-width: 1024px)" srcSet={heroWide} />');
    expect(home).toContain('className="hero-photo-zoom"');
    // the 1920 × 1080 crop stays for phones, tablets and sharing
    expect(jpegSize(path.join(process.cwd(), "public", HERO_NDSM))).toEqual({ width: 1920, height: 1080 });
  });

  it("ships the wide crop at its declared size", () => {
    const file = path.join(process.cwd(), "public", HERO_NDSM_WIDE.src);
    expect(jpegSize(file)).toEqual({ width: HERO_NDSM_WIDE.width, height: HERO_NDSM_WIDE.height });
  });

  it("zooms 1.2× from 1024px in the wide crop's proportions, keeping the headroom", () => {
    const at1024 = css.slice(css.indexOf("@media (min-width: 1024px) {\n  .hero-photo-zoom"));
    const block = at1024.slice(0, at1024.indexOf("}\n}"));
    expect(block).toContain("height: 120%;");
    // 1.2 × (4344 / 3984): the wide crop's width over the 16:9 crop's
    expect(block).toContain("width: 130.843%;");
    expect(Math.abs(1.2 * (4344 / 3984) * 100 - 130.843)).toBeLessThan(0.001);
    // the box keeps the photo's proportions: 1.30843 / (1.2 × 9/16) ≈ 2931 / 1512
    expect(Math.abs(1.30843 / (1.2 * 0.5625) - HERO_NDSM_WIDE.width / HERO_NDSM_WIDE.height)).toBeLessThan(0.001);
    expect(block).toContain("top: -1.074%;");
    for (const bp of ["1100px", "1152px", "2200px"]) {
      expect(css).toContain(`@media (min-width: ${bp}) {\n  .hero-photo-zoom {\n    left: calc(`);
    }
  });

  it("clips the photo in its own box and lets the artist line run to the jacket", () => {
    expect(home).toContain('<div className="relative overflow-hidden" style={{ aspectRatio: "1920 / 1080" }}>');
    expect(home).toContain('heroWide ? "hero-meta-zoom" : ""');
    expect(css).toMatch(/@media \(min-width: 1024px\) \{\s*\.hero-meta-zoom \{\s*max-width: none;/);
  });
});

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
