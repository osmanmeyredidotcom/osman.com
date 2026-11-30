/**
 * 30 November list (client, via VP): the menu's contact panel and the left
 * card of the Videos page.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { copyDefaults } from "@/data/page-copy";
import { demoVideos } from "@/data/demo/content";

const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");

describe("menu contact panel", () => {
  const menu = read("src/components/public/FullscreenMenu.tsx");

  it("carries the client's role line and location line, word for word", () => {
    expect(menu).toContain("Artist, Multi-instrumentalist, Vocalist, Music Director, Producer.");
    expect(menu).toContain("Rooted in Italy, based in Amsterdam, performing across Europe and beyond.");
    expect(menu).not.toMatch(/^\s*Multi-instrumentalist · bassist · composer\s*$/m);
    expect(menu).not.toMatch(/^\s*Amsterdam · Netherlands · Italy · Europe\s*$/m);
  });

  it("gives Booking & Inquiries the bookings address, shown and linked", () => {
    expect(menu).toContain("href={`mailto:${bookingsEmail}`}");
    expect(menu).toMatch(/className="u-link text-sm">\s*\{bookingsEmail\}/);
    expect(menu).not.toContain("mailto:${settings.contactEmail}");
    expect(read("src/components/public/SiteHeader.tsx")).toContain('bookingsEmail={contact("bookingsEmail")}');
    expect(copyDefaults("contact").bookingsEmail).toBe("bookings@osmanmeyredi.com");
  });
});

describe("Videos page, left card", () => {
  it("introduces the live piano video in two paragraphs", () => {
    const v = demoVideos.find((x) => x.id === "vid-website-landscape");
    expect(v?.title).toBe("Live piano by Osman Meyredi: a short preview of what he brings to a room.");
    const paras = (v?.description ?? "").split("\n\n");
    expect(paras).toEqual([
      "Solo piano, played live.",
      "Osman reads the room as he plays. He plays between his own compositions and – if requested – carefully chosen covers, from light classical and jazz to pop and film music. He follows the mood of the moment rather than a fixed setlist, so no two evenings sound the same.",
    ]);
    expect(v?.description).not.toContain("—");
    // Still first, beside the Cinetol video.
    const order = demoVideos.filter((x) => x.status === "PUBLISHED").sort((a, b) => a.sortOrder - b.sortOrder);
    expect(order[0].id).toBe("vid-website-landscape");
    expect(order[1].id).toBe("vid-cinetol-june-2026");
  });
});
