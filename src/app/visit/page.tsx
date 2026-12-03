import type { Metadata } from "next";
import Image from "next/image";
import { Reveal } from "@/components/Reveal";
import { Sheet } from "@/components/Sheet";
import { restaurant } from "@/content/site";
import { getHours } from "@/lib/cms";
import { hoursRows, hoursSentence, keepTogether, specialRows } from "@/lib/hours";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const hours = await getHours();
  const hoursPart = hoursSentence(hours);
  const open = hoursPart ? ` ${hoursPart}` : "";
  return pageMetadata(
    "/visit",
    "visit",
    `Favorite Son is at 1210 Forest Avenue, Staten Island.${open} Walk-in, dine-in.`,
  );
}

const instagramHandle = `@${new URL(restaurant.instagram).pathname.split("/").filter(Boolean)[0]}`;

export default async function VisitPage() {
  const hours = await getHours();
  const days = hours ? hoursRows(hours) : [];
  const specials = hours ? specialRows(hours) : [];
  return (
    <Sheet title="visit" footer={false}>
      <div className="visit-grid">
        <Reveal className="visit-copy">
          <p>
            <a href={restaurant.maps.google}>
              {restaurant.address.street}
              <br />
              {restaurant.address.city}, {restaurant.address.region}{" "}
              {restaurant.address.postal}
            </a>
          </p>
          <p>
            <a href={`tel:${restaurant.phoneTel}`}>{restaurant.phone}</a>
          </p>
          {days.length ? (
            <ul className="hours-list">
              {days.map(({ day, hours: line }) => (
                <li key={day}>
                  <span>{day}</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {specials.length ? (
            <ul className="hours-list hours-special" aria-label="special dates">
              {specials.map((row) => (
                <li key={row.date}>
                  <span>{keepTogether(row.day)}</span>
                  <span>{row.hours}</span>
                  {row.note ? <span className="hours-note">{keepTogether(row.note)}</span> : null}
                </li>
              ))}
            </ul>
          ) : null}
          <p>
            <a className="bracket-link" href={restaurant.reserve} target="_blank" rel="noopener">
              <span aria-hidden="true">[ </span>
              book a reservation
              <span aria-hidden="true"> ]</span>
            </a>
          </p>
          <p>
            <a href={restaurant.instagram}>{instagramHandle}</a>
          </p>
          <p className="visit-notes">
            {`${restaurant.notice.title}. ${restaurant.notice.body} there is a heated, enclosed patio. `}
            parties of 8 or more, please{" "}
            <a href={`tel:${restaurant.phoneTel}`}>call</a>.
          </p>
        </Reveal>
        <Reveal as="figure" className="visit-photo" delay={1}>
          <Image
            src="/photos/storefront.jpg"
            alt="Danny Ippolito outside Favorite Son at 1210 Forest Avenue."
            fill
            sizes="(max-width: 720px) 100vw, 400px"
            priority
          />
        </Reveal>
      </div>
    </Sheet>
  );
}
