/**
 * 30 November, VP's follow-ups: the homepage hero zoomed until the artist
 * line meets the jacket; Bio back to its centred column (Bio only); the
 * June's Night date in the box beside the name. Source-level guards; the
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

describe("June’s Night date in the box beside the name (VP 30-11, 1-12)", () => {
  const source = read("src/components/public/JunesNight.tsx");

  it("puts the date on the tagline's baseline from lg (VP 2-12), lines at their own spacing", () => {
    expect(source).toContain(
      'className="jn-when mt-8 lg:col-start-2 lg:row-start-3 lg:mt-0 lg:self-start lg:pt-[calc(1rem_+_5px)]"'
    );
    expect(source).toMatch(/font-display mt-4 text-2xl leading-snug text-ink-soft sm:text-3xl lg:col-start-1 lg:row-start-3/);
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

  it("is every template page's text column since 1-12 (VP: services pages like Bio)", () => {
    expect(READING_COLUMN).toBe(BIO_COLUMN);
    const tpl = read("src/components/public/BioTemplate.tsx");
    expect(tpl).toContain("column = READING_COLUMN,");
    // the overview register, Custom Music's pill and note, ZAPPATiKA
    // 2-12: the overview register is back at the full width (VP)
    expect(read("src/app/(public)/services/page.tsx")).not.toContain("READING_COLUMN");
    const library = read("src/app/(public)/services/music-library/page.tsx");
    expect(library).toContain("mt-10 ${READING_COLUMN}");
    // 2-12: the examples text sits on the players' left edge (VP)
    expect(library).toContain('<p className="mt-6 max-w-2xl text-sm leading-relaxed text-ink-soft">');
    expect(read("src/components/public/CollaborationFeature.tsx")).toContain("<div className={READING_COLUMN}>");
  });

  it("keeps media at full width: the Live Piano video sits outside the text column", () => {
    const piano = read("src/app/(public)/services/piano-for-events/page.tsx");
    expect(piano).toContain('<BioSection divider column="">');
    expect(piano.match(/<div className=\{READING_COLUMN\}>/g)).toHaveLength(3);
  });

  it("keeps the lighter, smaller intro of N04-14 (Archivo 500, 28px from 640px)", () => {
    const css = read("src/app/globals.css");
    const lead = css.slice(css.indexOf(".tpl-lead {"), css.indexOf(".eyebrow {"));
    expect(lead).toContain("font-weight: 500;");
    expect(lead).toContain("font-size: 1.375rem;");
    expect(lead).toContain("font-size: 1.75rem;");
  });
});

describe("Concerts lead and options (VP 2-12)", () => {
  const page = read("src/app/(public)/services/concerts/page.tsx");

  it("drops BOOK OSMAN LIVE from the lead on this page only, and swaps the videos link for the pill", () => {
    expect(page).toContain('<LeadCopy value={withoutBookLine(sv("concerts.intro"))} />');
    expect(page).toContain('eventProps={{ service: "concerts", position: "lead" }}');
    expect(page).not.toContain(`href="/shows/live-videos"`);
    // the Services overview keeps the full teaser
    expect(read("src/app/(public)/services/page.tsx")).not.toContain("withoutBookLine");
  });

  it("keeps the three options at the old full width", () => {
    expect(page).toContain('<BioSection divider labelledBy="concerts-options" column="">');
  });
});

describe("What the Fo (VP 12-12)", () => {
  it("is the newest single, with the links VP sent and the client's cover", async () => {
    const { demoReleases } = await import("@/data/demo/content");
    const fo = demoReleases.filter((r) => r.slug === "what-the-fo");
    expect(fo).toHaveLength(1);
    expect(fo[0]).toMatchObject({
      title: "What the Fo",
      releaseType: "SINGLE",
      relationshipType: "OWN_RELEASE",
      releaseDate: "2026-12-11",
      year: 2026,
      labelName: "Meyredi Records",
      artworkUrl: "/images/releases/what-the-fo.jpg",
      spotifyUrl: "https://open.spotify.com/track/7ugBLEmDqkoik36JmDy5KW",
      appleMusicUrl: "https://music.apple.com/nl/album/what-the-fo-extended-version/6840632393?i=6840632394&l=en-GB",
      youtubeUrl: "https://music.youtube.com/watch?v=tPTqysqAJ_4",
      status: "PUBLISHED",
      featured: true,
    });
    expect(jpegSize(path.join(process.cwd(), "public/images/releases/what-the-fo.jpg"))).toEqual({ width: 1200, height: 1200 });
    expect(demoReleases.filter((r) => r.featured).map((r) => r.slug)).toEqual(["what-the-fo"]);
  });
});
