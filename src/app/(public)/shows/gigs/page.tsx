import type { Metadata } from "next";
import Image from "next/image";
import { getRepos } from "@/server/repositories";
import {
  agendaLink,
  formatAgendaDate,
  pastPublished,
  upcomingPublished,
} from "@/lib/events";
import type { EventRecord } from "@/lib/types";
import { breadcrumbJsonLd, JsonLd, musicEventJsonLd } from "@/lib/seo";
import { Container } from "@/components/shared/Container";
import { AgendaWall, type AgendaRow } from "@/components/public/AgendaWall";
import { Reveal } from "@/components/motion/Reveal";

export const dynamic = "force-dynamic";

/** Backdrop photo: Osman on stage, the same live shot as the homepage hero. */
const GIGS_BACKDROP = "/images/home-hero-landscape.jpg";

// 12-10 feedback round: the destination is Upcoming collaboration gigs.
export const metadata: Metadata = {
  title: "Upcoming Collaboration Gigs | Agenda",
  description:
    "Osman Meyredi's gig agenda: every upcoming collaboration gig and festival set, plus the nights already played.",
  alternates: { canonical: "/shows/gigs" },
};

function toRow(event: EventRecord, isPast: boolean): AgendaRow {
  return {
    id: event.id,
    dateLabel: formatAgendaDate(event.date),
    title: event.title,
    venue: event.venue,
    city: event.city,
    collaborators: event.collaborators,
    isPast,
    state: event.eventState,
    // Past events keep their place on the wall but never link out (stale
    // ticket pages must not look purchasable).
    link: isPast ? null : agendaLink(event),
    imageUrl: event.imageUrl,
    imageAlt: event.imageAlt,
    imageCredit: event.imageCredit,
  };
}

/**
 * Upcoming Gigs — precision pack 01. A typographic agenda wall in the
 * composition of the Black Star reference: future events bright, past events
 * ticked off and retained as performance history, the event itself the
 * interactive object, photos revealed through the shared preview layer.
 */
export default async function UpcomingGigsPage() {
  const events = await getRepos().events.list();
  // 12-10 feedback (P22-X283, confirmed by VP 22-10): the wall over the
  // photograph highlights only upcoming nights; every past event moves into
  // the dropdown below — all of them, no 2-3 cap (U5), no outside preview.
  const upcoming = upcomingPublished(events);
  const upcomingRows: AgendaRow[] = upcoming.map((e) => toRow(e, false));
  const pastRows: AgendaRow[] = pastPublished(events).map((e) => toRow(e, true));

  return (
    <>
      <section className="relative isolate py-20 sm:py-24">
        {/* 25-09-2026: a live photo behind the wall, held in place while the
            dates scroll over it; 4-11 (N04-29): brighter, so the face shows.
            Still the same live shot: a solo performance photo replaces it
            when one is supplied (no band shots here). */}
        <div className="gigs-backdrop" aria-hidden="true">
          <div className="gigs-backdrop-frame">
            <Image src={GIGS_BACKDROP} alt="" fill sizes="100vw" className="object-cover" />
          </div>
        </div>
        <Container wide>
          {/* Event JSON-LD for upcoming gigs only — past events stay on the
              wall visually but are never marked up as bookable (§35). */}
          {upcoming.map((event) => (
            <JsonLd key={event.id} data={musicEventJsonLd(event)} />
          ))}
          <JsonLd
            data={breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Shows", path: "/shows" },
              { name: "Upcoming collaboration gigs", path: "/shows/gigs" },
            ])}
          />

          {/* 4-11 feedback (N04-28): the heading in the site's display face
              and sentence case, the size and weight of every page heading
              (only a named concert such as June’s Night keeps capitals). */}
          <Reveal variant="text">
            <p className="eyebrow">Shows</p>
            <h1 className="font-display mt-4 text-4xl leading-tight sm:text-5xl">
              Upcoming collaboration gigs
            </h1>
            {/* 12-10 feedback: played nights moved off the wall into the
                dropdown below, so the old second sentence no longer applies. */}
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">
              Shows performed with bands and other artists.
            </p>
          </Reveal>

          {/* 1-12 (VP: "move the dates below the heading Upcoming
              collaboration gigs and make them aligned with each other"):
              the dates follow the heading on its left edge, 48 / 64px under
              the line (was 64 / 96px, on the right). */}
          <div className="mt-12 sm:mt-16">
            {upcomingRows.length > 0 ? (
              <Reveal variant="card" delay={100}>
                <AgendaWall rows={upcomingRows} />
              </Reveal>
            ) : (
              <Reveal variant="text" delay={100}>
                <p className="border-t border-line pt-8 text-ink-soft">
                  No dates are announced at the moment. New gigs land here first.
                </p>
              </Reveal>
            )}
          </div>

          {/* Past gigs — all of them, inside the dropdown (P21-X280 read with
              the user's confirmation: the dropdown holds the complete
              archive). The liked red completed-gig tick is kept: it draws in
              once when a row first becomes visible and stays drawn.
              2-11 (VP): the Past gigs toggle lines up with the dates above
              it (readmore-wall); since 1-12 that is the left edge, under
              the heading. */}
          {pastRows.length > 0 && (
            <div className="mt-20 border-t border-line pt-8">
              <details className="readmore readmore-wall">
                <summary className="readmore-summary" data-cursor="MORE">
                  <span className="readmore-more">
                    Past gigs <span className="readmore-glyph" aria-hidden="true">+</span>
                  </span>
                  <span className="readmore-less">
                    Past gigs <span className="readmore-glyph" aria-hidden="true">−</span>
                  </span>
                </summary>
                <div className="readmore-content">
                  <div className="mt-10">
                    <AgendaWall rows={pastRows} armChecksOnReveal />
                  </div>
                </div>
              </details>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
