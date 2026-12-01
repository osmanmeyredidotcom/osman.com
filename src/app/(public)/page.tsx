import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getRepos } from "@/server/repositories";
import { getPageCopy, getStoredCopy } from "@/server/copy";
import { GALLERY_PAGE_ID, GALLERY_SLOTS } from "@/data/page-copy";
import { HOME_GALLERY, type GalleryImage } from "@/data/home-gallery";
import { upcomingPublished } from "@/lib/events";
import { JsonLd, pageOpenGraph, personJsonLd, videoJsonLd } from "@/lib/seo";
import { Container } from "@/components/shared/Container";
import { CopyText } from "@/components/public/CopyText";
import { VideoEmbed } from "@/components/public/VideoEmbed";
import { EventList } from "@/components/public/EventList";
import { IntroMovieReveal } from "@/components/public/IntroMovieReveal";
import { TrackedLink } from "@/components/public/TrackedLink";
import { RecordSleeve } from "@/components/public/RecordSleeve";
import { HomeScrollGallery } from "@/components/public/HomeScrollGallery";
import { JunesNightHighlight } from "@/components/public/JunesNight";
import { junesNightIsUpcoming } from "@/data/junes-night";
import { Reveal } from "@/components/motion/Reveal";
import { RecordShelfCarousel } from "@/components/public/RecordShelfCarousel";
import { homepageReleases } from "@/lib/releaseOrder";
import { heroWideSource } from "@/data/home-hero";

export const dynamic = "force-dynamic";

/**
 * Home metadata — SEO foundation §23 title direction, adjusted to the
 * approved wording: the client's Final About Content says "Italian-born",
 * so the title says Italian-Born rather than the brief's "Italian"
 * (§23: "verify every descriptor against the latest approved content").
 */
export async function generateMetadata(): Promise<Metadata> {
  const c = await getPageCopy("home");
  return {
    title: { absolute: c("seo.title") },
    description: c("seo.description"),
    alternates: { canonical: "/" },
    openGraph: pageOpenGraph({
      title: c("seo.title"),
      description: c("seo.description"),
      path: "/",
      image: c("hero.image"),
      imageAlt: c("hero.imageAlt"),
    }),
  };
}

const RELEASE_TYPE_LABELS = {
  SINGLE: "Single",
  EP: "EP",
  ALBUM: "Album",
  COLLABORATION: "Collaboration",
} as const;

export default async function HomePage() {
  const repos = getRepos();
  const [settings, allEvents, allReleases, c, storedCopy] =
    await Promise.all([
      repos.settings.get(),
      repos.events.list(),
      repos.releases.list(),
      getPageCopy("home"),
      getStoredCopy(),
    ]);

  // The hero's desktop crop, when the hero is the NDSM photograph (30-11).
  const heroWide = heroWideSource(c("hero.image"));

  // Homepage gallery: Studio slot overrides merged over the approved set
  // (Pages → Homepage gallery). An emptied src hides that slot.
  const galleryImages: GalleryImage[] = [];
  for (let n = 1; n <= GALLERY_SLOTS; n++) {
    const d = HOME_GALLERY[n - 1];
    const slot = (part: string): string | undefined => {
      const v = storedCopy[`${GALLERY_PAGE_ID}.slot${n}.${part}`];
      return v == null || v === "" ? undefined : v;
    };
    const src = slot("src") ?? d?.src;
    const stored = ["src", "alt", "aspect", "width", "height"].some((p2) =>
      Object.prototype.hasOwnProperty.call(storedCopy, `${GALLERY_PAGE_ID}.slot${n}.${p2}`)
    );
    // A slot the Studio explicitly emptied stays hidden even if a default exists.
    if (stored && slot("src") === undefined) continue;
    if (!src) continue;
    const aspectRaw = slot("aspect") ?? d?.aspect ?? "portrait";
    const aspect: GalleryImage["aspect"] =
      aspectRaw === "landscape-wide" || aspectRaw === "landscape" ? aspectRaw : "portrait";
    galleryImages.push({
      src,
      alt: slot("alt") ?? d?.alt ?? "",
      aspect,
      width: Number(slot("width") ?? d?.width ?? 1400),
      height: Number(slot("height") ?? d?.height ?? 1400),
      temporary: d?.temporary ?? false,
      // The slight zoom belongs to the default photo; a Studio replacement
      // shows unzoomed at its own aspect ratio.
      zoom: src === d?.src ? d?.zoom : undefined,
      focus: src === d?.src ? d?.focus : undefined,
    });
  }

  const nextDates = upcomingPublished(allEvents).slice(0, 5);
  // 2-11 (VP): June’s Night (2 June 2028) leads On stage soon until it's played.
  const showJunesNight = junesNightIsUpcoming();
  // 19-11 (N19-03, Jolene and Varsha): the newest release is featured once
  // and the records shelf starts with the one before it, at most five; a new
  // upload takes over the feature by itself, the old feature opens the shelf
  // and the oldest drops off the homepage (it stays under Releases).
  const { featured: featuredRelease, shelf } = homepageReleases(
    allReleases.filter((r) => r.status === "PUBLISHED" && r.rightsStatus !== "DO_NOT_PUBLISH")
  );

  const socialUrls = [
    settings.instagramUrl,
    settings.youtubeUrl,
    settings.tiktokUrl,
    settings.linkedinUrl,
    settings.facebookUrl,
  ].filter((u): u is string => Boolean(u));

  const rawListenLinks: { label: string; href: string | null }[] = featuredRelease
    ? [
        { label: "Spotify", href: featuredRelease.spotifyUrl },
        { label: "Apple Music", href: featuredRelease.appleMusicUrl },
        { label: "Bandcamp", href: featuredRelease.bandcampUrl },
        { label: "YouTube", href: featuredRelease.youtubeUrl },
      ]
    : [];
  const listenLinks = rawListenLinks.filter(
    (l): l is { label: string; href: string } => Boolean(l.href)
  );

  return (
    <>
      <JsonLd data={personJsonLd(socialUrls)} />

      {/* Announcement */}
      {settings.announcement && (
        <div className="border-b border-line bg-canvas-soft">
          <Container wide>
            <p className="py-3 text-center text-sm text-ink-soft">{settings.announcement}</p>
          </Container>
        </div>
      )}

      {/* Hero V3 — Round 2 Keynote slide 2: landscape image-led landing in
          the adele.com direction. No giant OSMAN MEYREDI repetition (the
          header logotype carries the identity); the supplied landscape live
          shot leads. h1 stays for accessibility/SEO but is visually hidden.
          12-10 feedback round (P03-X213/215): the hero image itself carries
          no logo or logomark, and the artist line with the existing controls
          sits at the image's bottom left. On small screens the image is too
          shallow for an overlay, so the same block stays in the flow above
          it; nothing is duplicated. */}
      <section className="border-b border-line">
        <Container wide>
          <h1 className="sr-only">Osman Meyredi</h1>
        </Container>
        <div className="relative">
          {/* 22-10 correction (item 1 / X215), restored 2-11 (VP: "place the
              section in the image to the original place, on the bottom
              left"): the artist line and controls sit as one stacked group
              in the image's bottom-LEFT corner, taking althome's
              .ah-hero-foot/.ah-hero-meta as the reference — 42rem max width,
              althome's viewport-edge insets (clamp 20–56px from the left,
              20–44px from the bottom) and its legibility gradient rising
              from the bottom. November's top-left move (N1c) is undone. On
              small screens the image is too shallow for an overlay, so the
              same block stays in the flow above it; nothing is duplicated. */}
          {/* 5-11 (VP): "make the text on the image aligned in indentation
              with the on stage soon heading, and make the text on image a bit
              bigger and responsive to screen sizes". The foot now uses the
              same Container wide as "On stage soon" (max 72rem, 20/32px
              padding), so the artist line, the heading below and the header
              share one left edge at every width (it replaces althome's
              viewport-edge insets). Sizes are fluid (.hero-roles, .hero-cta,
              .hero-link). On md+ the block stops before Osman's jacket, whose
              left edge sits at about 60% of the image's width: the artist
              line stays on one line wherever it fits and wraps rather than
              running into him. */}
          {/* 4-11 feedback (N04-02, Jolene: "the small letters left bottom,
              artist, multi-instrumentalist, and the click buttons, we move up
              a little bit"): on md+ the block sits higher on the image, its
              bottom inset 6vw (40 to 104px; 86px at 1440) instead of 3vw
              (20 to 44px). Same left edge and sizes. */}
          <div className="hero-foot md:absolute md:inset-x-0 md:bottom-0 md:z-10">
            <Container wide>
              <div
                className={`hero-meta-in hero-meta grid pt-10 pb-8 sm:pt-12 md:pt-28 md:pb-[clamp(40px,6vw,104px)] ${
                  heroWide ? "hero-meta-zoom" : ""
                }`}
              >
                {/* Keynote slide 2 exact role wording, dots between roles. */}
                <p className="eyebrow hero-roles leading-relaxed">{c("roles")}</p>
                <div className="hero-actions flex flex-wrap items-center">
                  <Link href="/shows" data-cursor="DATES" className="btn-pill hero-cta">
                    See dates
                  </Link>
                  {/* Round 3 header slide: capital I — "Booking & Inquiries". */}
                  <Link href="/contact" data-cursor="BOOK" className="u-link hero-link">
                    Booking &amp; Inquiries
                  </Link>
                </div>
              </div>
            </Container>
          </div>
          {/* Landscape hero — full-bleed width, masked reveal, quiet ambient
              drift retained. 2-11 (VP): the photograph is now the NDSM kade
              portrait by Joyce van Doorn (JVDPhotography, 29-10-2026), in
              her own edit "-18 v2" (Website/01. Home, 3-11; it replaces the
              2-11 retouch from FOTO'S/Edited/Homepage), same frame.
              VP: the frame must not show the zip, so the crop ends at y 2430,
              above the jacket's zip pull (its slider starts at about y 2515);
              the dark wall on the left carries the artist line and buttons.
              5-11 (VP): "reduce the gap above the head by at least 50%, the
              image still should cover the whole screen". The 16:9 crop now
              starts at y 189 instead of 0 (x 120 to 4104, y 189 to 2430, 3984
              × 2241, saved at 1920 × 1080), so the headroom above the top
              curls goes from 7.0% to 2.9% of the width (135 → 55 px in the
              file, 59% less). Same bottom edge, so still no zip pull; the box
              is still full-width 16:9. His right sleeve stays in frame.
              It supersedes the client-supplied performance photograph
              (Aditya, 11-09-2026), which stays on the gigs backdrop and as
              the default share image. Studio: Pages → Home → Hero image. */}
          {/* 30-11 (VP: "zoom in the hero image enough that the music
              director text touches the jacket. like or of director should
              be on the jacket"): from 1024px the NDSM photograph comes from
              its wider, sharper crop (HERO_NDSM_WIDE) and is zoomed 1.2× so
              the jacket's left edge meets the O of DIRECTOR at every width
              (.hero-photo-zoom). Phones and tablets keep the 1920 × 1080
              crop unchanged. The box clips its photo itself, so the zoom
              never spills out, with or without motion. Any other Studio
              hero image shows full-frame as before. */}
          <div className="hero-image-mask">
            <div className="hero-image-inner">
              <div className="hero-ambient">
                <div className="relative overflow-hidden" style={{ aspectRatio: "1920 / 1080" }}>
                  {heroWide ? (
                    <picture>
                      <source media="(min-width: 1024px)" srcSet={heroWide} />
                      <img
                        src={c("hero.image")}
                        alt={c("hero.imageAlt")}
                        fetchPriority="high"
                        loading="eager"
                        decoding="async"
                        className="hero-photo-zoom"
                      />
                    </picture>
                  ) : (
                    <Image
                      src={c("hero.image")}
                      alt={c("hero.imageAlt")}
                      fill
                      priority
                      sizes="100vw"
                      className="object-cover"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Next dates. 4-11: directly under the hero (whose bottom rule
          separates them); the instruments strip now follows this section. */}
      <section className="py-24">
        <Container wide>
          <Reveal variant="text">
            {/* 2-11 (VP): "All dates" is the hero's See dates pill (btn-pill),
                not an underlined link, sitting on the heading's bottom line. */}
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="eyebrow">Next dates</p>
                <h2 className="font-display mt-3 text-3xl sm:text-4xl">On stage soon</h2>
              </div>
              <Link href="/shows" data-cursor="DATES" className="btn-pill shrink-0">
                All dates
              </Link>
            </div>
          </Reveal>
          {/* 2-11 (VP): June’s Night, the most important solo concert, as
              its own highlight above the regular dates (not repeated as a
              row). It goes once the night has been played. */}
          {showJunesNight && (
            <Reveal variant="card" delay={80}>
              <JunesNightHighlight position="home" className="mt-10" />
            </Reveal>
          )}
          <div className="mt-10">
            {nextDates.length > 0 ? (
              <Reveal variant="card" delay={120}>
                <EventList events={nextDates} />
              </Reveal>
            ) : (
              <p className="border-t border-line pt-6 text-ink-soft">
                {showJunesNight
                  ? "More dates appear here as soon as they are confirmed. In the meantime, there is plenty to"
                  : "No public dates are in the diary right now. In the meantime, there is plenty to"}{" "}
                <Link href="/shows/live-videos" data-cursor="WATCH" className="u-link">
                  watch
                </Link>{" "}
                and{" "}
                <Link href="/music" data-cursor="LISTEN" data-cursor-style="disc" className="u-link">
                  listen to
                </Link>
                .
              </p>
            )}
          </div>
        </Container>
      </section>

      {/* The instruments strip that followed On stage soon is gone. 19-11
          (N19-01, Jolene: "here in the middle where you just saw it, I
          don't understand why it is there … so you can have it there [in
          the footer] and then in the middle you remove it"). The footer's
          instrument marquee stays on every page. (It had moved here from
          under the hero on 4-11, N04-03.) */}

      {/* Featured music (Headztones direction): one release dominates —
          sticky oversized sleeve, display title, vinyl out of the sleeve,
          listen platforms as drawn-border actions.
          4-11 feedback (N04-06, slide: "Could we take the vinyl record more
          to right so that inner circle is visible? Reduce the width of the
          text and paragraph."; call: "this vinyl is overlapping the text …
          let's just shift it towards the right"): the disc now rests half
          out of the sleeve, as on the records shelf, so its label shows; the
          two columns are equal, so the text column is narrower and starts
          clear of the disc. On hover the disc only slides a little further
          (no turning, N04-33: one animation). The title is in its own
          letters, not capitals (N04-04). */}
      {featuredRelease && (
        <section className="feat-hover group/feat border-t border-line bg-canvas-soft py-24">
          <Container wide>
            <Reveal variant="text">
              <p className="eyebrow">Featured release</p>
            </Reveal>
            <div className="mt-12 grid items-start gap-x-14 gap-y-10 lg:grid-cols-2">
              <div className="lg:sticky lg:top-24">
                <RecordSleeve
                  title={featuredRelease.title}
                  year={featuredRelease.year}
                  tone="#a34b46"
                  artworkUrl={featuredRelease.artworkUrl}
                  withVinyl
                  spinVinyl={false}
                  vinylClassName="feat-vinyl"
                  className="w-[70%]"
                />
              </div>
              <div>
                {featuredRelease.relationshipType !== "OWN_RELEASE" &&
                  featuredRelease.primaryArtistName && (
                    <p className="tabular text-sm tracking-[0.18em] text-ink-soft uppercase">
                      {featuredRelease.primaryArtistName}
                    </p>
                  )}
                <h2 className="font-display mt-2 text-5xl leading-[1.02] sm:text-6xl">
                  {featuredRelease.title}
                </h2>
                <p className="tabular mt-4 text-sm tracking-wide text-ink-faint uppercase">
                  {/* 4-11 (N04-35): "band project" goes everywhere. */}
                  {featuredRelease.relationshipType === "COLLABORATION_RELEASE"
                    ? "Collaboration"
                    : featuredRelease.relationshipType === "CONTRIBUTING_ARTIST"
                      ? "Appears on"
                      : RELEASE_TYPE_LABELS[featuredRelease.releaseType]}
                  {featuredRelease.year ? ` · ${featuredRelease.year}` : ""}
                </p>
                {featuredRelease.osmanCredit && (
                  <p className="mt-2 text-sm text-ink-soft">{featuredRelease.osmanCredit}</p>
                )}
                {featuredRelease.description && (
                  <p className="mt-6 max-w-xl leading-relaxed text-ink-soft">
                    {featuredRelease.description}
                  </p>
                )}
                {featuredRelease.credits && !featuredRelease.osmanCredit && (
                  <p className="mt-3 text-sm text-ink-faint">{featuredRelease.credits}</p>
                )}
                {listenLinks.length > 0 && (
                  <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2">
                    {listenLinks.map((l) => (
                      <li key={l.label}>
                        <TrackedLink
                          href={l.href}
                          external
                          event="listen_click"
                          eventProps={{ platform: l.label, release: featuredRelease.slug }}
                          data-cursor="LISTEN"
                          data-cursor-style="disc"
                          className="platform-link text-sm font-medium tracking-wide uppercase"
                        >
                          {l.label}
                        </TrackedLink>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-8">
                  <Link href="/music" data-cursor="VIEW" className="u-link text-sm hover:text-accent-strong">
                    The full discography
                  </Link>
                </p>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* 12-10 feedback round (P03-X225): the homepage Bio teaser is removed.
          The Bio itself lives on /about, reachable from the menu and footer. */}

      {/* RECORDS — Round 3 Keynote: back to the sleeve treatment where the
          vinyl comes out of its cover, and no turning. The Disco Sparks
          "Keep Your Eye on the Sparrow" was removed from the set (its
          Special 45 stays). 31-10 (HOMEPAGE_RECORDS_CAROUSEL_RESTORE): the
          same set as one horizontal shelf, newest release first by release
          date, each disc already out of its sleeve at rest. */}
      {/* 1-11 (records scrolling brief): the shelf owns its section so the
          label and heading stay in view while it pins and page scrolling
          moves the records, as in the photo gallery below. */}
      {/* 2-11 (VP): "the two carousels right under each other is maybe not
          working really well … a carousel, a video and then again a
          carousel, keeping in mind that the photos should be the 2nd
          carousel". The records shelf now comes first, the intro film sits
          between, and the photo gallery is the second carousel. */}
      {/* 19-11 (N19-03): without the featured release ("let's not repeat
          it here"), the previous releases, newest first, five at most. */}
      {shelf.length > 0 && (
        <RecordShelfCarousel
          releases={shelf}
          heading={
            <>
              <p className="eyebrow" style={{ color: "var(--color-ink-faint)" }}>
                The records
              </p>
              {/* 4-11 (N04-04, slide: "Use sentence case"): the homepage
                  heading style of On stage soon, not capitals. */}
              <h2 className="font-display mt-3 text-3xl sm:text-4xl">
                Spin through the shelf
              </h2>
            </>
          }
        />
      )}

      {/* November feedback (N1a): the intro movie and the image gallery swap
          places — the reveal band now follows the featured release, the
          gallery moves to the bottom of the page (just above the press band).
          2-11: the film now sits between the two carousels, after the
          records shelf. */}
      {/* 22-10 item 4: the homepage intro movie, revealed in althome's intro
          manner with the OM monogram (the vinyl menu icon's mark) in place of
          the name text. The web rendition is derived from the supplied
          Final_Homepage_IntroMovie.mov; the original stays untouched in the
          client's folder. 12-11 (Jolene, "Adjustment in movies OM", 9-11):
          now derived from her revised Website/01. Home/Homepage Intro
          Movie.mov (8-11; the old master is renamed Draft.mov). The scene
          with the extras and the closing full-name logo are cut, 46.3 s
          instead of 55.8 s. Same encode as before (1080p H.264 CRF 22
          veryfast, max 6 Mb/s; AAC 192k at -1.5 dB; faststart; no
          metadata). The opening is unchanged. Since 16-11 the poster is the
          film's first frame, and since 18-11 the film starts from that frame
          when the band scrolls into view (IntroMovieReveal). */}
      <IntroMovieReveal
        videoSrc="/videos/home-intro.mp4"
        poster="/images/videos/home-intro-poster.jpg"
      />

      {/* 12-10 feedback round (P03-X229): the collaborations/projects teaser
          is removed from the homepage; the full story stays on /music. */}

      {/* 22-10 correction (item 4, VP 22-10): the approved OM curtain/intro
          asset has arrived as Final_Homepage_IntroMovie, so the featured-video
          band that held the X217-reserved slot "until it arrives" is gone, and
          the reveal band sat at the bottom of the page, per the clarified
          placement — until November (N1a) moved it up after the featured
          release and gave its old place to the gallery. */}

      {/* 12-10 feedback round: the shop teaser (P03-X239, final reply in its
          thread) and the bottom booking button (P03-X241) are removed. The
          shop route stays reachable directly; booking lives in the header
          and on /contact. */}

      {/* Homepage gallery — Adele-reference scrolling gallery (brief
          20-09-2026), fully replacing the former "Four ways to work with
          Osman Meyredi" services overview in this slot. Services remain
          reachable through the menu and /services pages. The image set is
          the approved temporary selection from the master content folder —
          see docs/home-gallery-manifest-2026-09-20.md for sources and how
          to swap in the final curated photos. */}
      <HomeScrollGallery images={galleryImages} />

      {/* 5-11 (VP): "completly remove the press release section from
          homepage". The press band (Corriere del Trentino, November N1b) is
          gone from /; the press itself stays on /media, reachable from the
          menu and footer. */}

      {/* Interview — 2-11 (VP): the Storytime · Evoluzione Radio interview
          (28-10-2026), the last section before the footer, now directly
          after the photo gallery. Same section grammar as "Next dates": eyebrow, h2 in the
          homepage heading size (font-display text-3xl sm:text-4xl), one
          short paragraph in the site's body size, then the video at the
          full content width. The video is the client's WITH SUBTITLES cut
          (Osman Meyredi's own voice in Italian, English subtitles), hosted
          on the site: Storytime's YouTube upload auto-dubs English-language
          visitors into an AI voice, so it is not embedded. Click to play,
          nothing loads before. Heading, text, video and still are
          Studio-editable (Pages → Home). */}
      {/* 5-11: with the charcoal press band gone, the interview takes the
          hairline top border every other homepage section has, so it is
          marked off from the pinned gallery above. */}
      <section aria-labelledby="home-interview" className="border-t border-line py-24">
        <JsonLd
          data={videoJsonLd({
            id: "home-interview",
            slug: "home-interview",
            title: c("interview.videoTitle"),
            description: c("interview.text"),
            platform: "file",
            videoUrl: c("interview.video"),
            thumbnailUrl: c("interview.poster"),
            venue: null,
            performanceDate: null,
            year: null,
            tags: [],
            status: "PUBLISHED",
            featured: false,
            sortOrder: 0,
            createdAt: "",
            updatedAt: "",
          })}
        />
        <Container wide>
          <Reveal variant="text">
            <p className="eyebrow">Interview</p>
            <h2 id="home-interview" className="font-display mt-3 text-3xl sm:text-4xl">
              {c("interview.heading")}
            </h2>
            <CopyText
              value={c("interview.text")}
              className="mt-6 max-w-xl leading-relaxed text-ink-soft"
            />
          </Reveal>
          <Reveal variant="card" delay={120}>
            <VideoEmbed
              title={c("interview.videoTitle")}
              platform="file"
              videoUrl={c("interview.video")}
              thumbnailUrl={c("interview.poster")}
              className="mt-10"
            />
          </Reveal>
        </Container>
      </section>
    </>
  );
}
