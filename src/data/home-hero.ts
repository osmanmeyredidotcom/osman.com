import { sitePath } from "@/data/media-images";

/**
 * The homepage hero's desktop framing. 30-11 (VP: "can you zoom in the hero
 * image enough that the music director text touches the jacket. like or of
 * director should be on the jacket").
 *
 * The photograph is Joyce van Doorn's "-18 v2" (JVDPhotography, 6000 ×
 * 4002, Adobe RGB, sha256 e2746ebbecde). HERO_NDSM is the 5-11 crop,
 * (120, 189)–(4104, 2430), saved at 1920 × 1080: phones and tablets keep
 * it exactly as before, and it stays the share image. From 1024px the hero
 * shows HERO_NDSM_WIDE instead: the same crop, same top and bottom (so
 * still no zip pull), run on to x 4464 so there is wall to spare on the
 * right, (120, 189)–(4464, 2430), 4344 × 2241, saved at 2931 × 1512 (1.4
 * times the 1920 file's pixel density, so the zoom stays sharp), sRGB
 * (relative colorimetric + BPC), q85 progressive, EXIF Artist/Copyright
 * Joyce van Doorn. The zoom and the framing are in globals.css
 * (.hero-photo-zoom).
 *
 * Only this photograph gets the zoom: a different hero image set in Studio
 * shows full-frame as before, since the framing is measured on this
 * jacket.
 */
export const HERO_NDSM = "/images/home-hero-ndsm-kade.jpg";

export const HERO_NDSM_WIDE = {
  src: "/images/home-hero-ndsm-kade-wide.jpg",
  width: 2931,
  height: 1512,
} as const;

/** The desktop source for the hero, when the hero is the NDSM photograph. */
export function heroWideSource(src: string): string | null {
  return sitePath(src) === HERO_NDSM ? HERO_NDSM_WIDE.src : null;
}
