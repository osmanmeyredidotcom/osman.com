import type { Metadata } from "next";
import { getPageCopy } from "@/server/copy";
import { Reveal } from "@/components/motion/Reveal";
import { TrackedLink } from "@/components/public/TrackedLink";
import { ReservedSlot } from "@/components/public/ReservedSlot";
import { VideoEmbed } from "@/components/public/VideoEmbed";
import { PageBanner } from "@/components/public/PageBanner";
import {
  BioSection,
  READING_COLUMN,
  BodyCopy,
  ChapterHeading,
  LeadCopy,
  TemplateCta,
  TitleBand,
} from "@/components/public/BioTemplate";
import { breadcrumbJsonLd, JsonLd, pageOpenGraph } from "@/lib/seo";
import { copyDefaults } from "@/data/page-copy";

export const dynamic = "force-dynamic";

/** The supplied banner (Studio: Pages → Live Piano → Page image). */
const PIANO_BANNER = copyDefaults("service-live-piano")["image"];

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPageCopy("service-live-piano");
  return {
    title: { absolute: c("seo.title") },
    description: c("seo.description"),
    alternates: { canonical: "/services/piano-for-events" },
    openGraph: pageOpenGraph({
      title: c("seo.title"),
      description: c("seo.description"),
      path: "/services/piano-for-events",
      image: c("image"),
      imageAlt: c("imageAlt"),
      // The size of the default banner (152A0561, 19-11).
      imageWidth: 3840,
      imageHeight: 2560,
    }),
  };
}

/**
 * Live Piano — 4-11 feedback (N04-18: "this particular page needs to be
 * designed like bio one", the 12-10 call): the Bio template. Title band,
 * the full-width banner (since 19-11 the close-up of his hands on the keys,
 * 152A0561, N19-06; Live Piano 7 before), then Bio's reading
 * column: the intro as the lead, the three approved paragraphs, the listen
 * chapter with the piano video (click to play, privacy-enhanced embed) and
 * the one booking pill. Same Studio copy, word for word; the earlier split
 * columns and the separate listen band are gone, so nothing floats off the
 * column (N04-21). The services sub-navigation stays visible while
 * scrolling (N04-20).
 */
export default async function PianoForEventsPage() {
  const [c, sv] = await Promise.all([
    getPageCopy("service-live-piano"),
    getPageCopy("services"),
  ]);

  return (
    <article>
      {/* BreadcrumbList (§37) — mirrors the visible Services sub-nav hierarchy. */}
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: sv("piano.title"), path: "/services/piano-for-events" },
        ])}
      />

      <section>
        <TitleBand
          eyebrow="Services"
          title={sv("piano.title")}
          tags={c("strip")}
        />
        {/* The supplied close-up is 3:2 with both hands across the middle:
            at the banner proportion the crop sits a little below the top so
            both hands and the keys stay in frame. Any other image keeps the
            banner's top anchor. */}
        <PageBanner
          src={c("image")}
          alt={c("imageAlt")}
          imageClassName={
            c("image") === PIANO_BANNER ? "object-[50%_45%]" : undefined
          }
        />
      </section>

      <BioSection>
        <LeadCopy value={c("intro")} />
      </BioSection>

      {/* The approved copy (one Studio field, three paragraphs), then the
          listen chapter and the booking pill, as Bio's story closes.
          1-12 (VP: text in the centred column, "dont change any size of
          images"): the section holds the video at its full width, so the
          text, the chapter heading and the pill each sit in the centred
          column. */}
      <BioSection divider column="">
        <Reveal variant="text">
          <div className={READING_COLUMN}>
            <BodyCopy value={c("body")} />
          </div>
        </Reveal>

        <section aria-labelledby="piano-listen" className="mt-14 sm:mt-16">
          <Reveal variant="text">
            <div className={READING_COLUMN}>
              <ChapterHeading id="piano-listen">
                {c("listenHeading")}
              </ChapterHeading>
            </div>
          </Reveal>
          {/* 4-11: the video is on YouTube, shown as the site's
              click-to-play player (nothing from YouTube loads before the
              click). The "Coming soon" slot stays as the fallback if the
              default link is ever removed. */}
          <Reveal variant="card" delay={90}>
            <div className="mt-8">
              {c("listenVideo") ? (
                <VideoEmbed
                  title={c("listenVideoTitle")}
                  platform={
                    /vimeo\.com/.test(c("listenVideo")) ? "vimeo" : "youtube"
                  }
                  videoUrl={c("listenVideo")}
                  thumbnailUrl={c("listenVideoPoster") || null}
                />
              ) : (
                <ReservedSlot />
              )}
            </div>
          </Reveal>
        </section>

        <div className={READING_COLUMN}>
          <TemplateCta>
            <TrackedLink
              href="/contact?type=LIVE_PIANO"
              event="service_inquiry_click"
              eventProps={{ service: "piano-for-events", position: "closing" }}
              className="btn-pill"
              data-cursor="BOOK"
            >
              {/* 22-10 round 2 (R2-2): the page-end pill carries the shared
                  bottom-CTA wording. */}
              {c("ctaLabelClosing")}
            </TrackedLink>
          </TemplateCta>
        </div>
      </BioSection>
    </article>
  );
}
