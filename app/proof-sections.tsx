import Image from "next/image";
import { SocialBrandIcon } from "./social-brand-icon";
import Link from "next/link";
import { business, siteUrl } from "./business";
import { projects, reviews, type Project, type ProjectVideo, type Review } from "./proof";

/** Which items a page shows: one service's, the homepage highlights, or everything. */
type Scope = { service?: string; city?: string; all?: boolean };

function photosFor(project: Project, { service, city, all }: Scope) {
  if (all) return project.photos;
  if (city) return project.city === city ? project.photos.filter((photo) => photo.featured) : [];
  return project.photos.filter((photo) => (service ? photo.service === service : photo.featured));
}

function reviewsFor({ service, city, all }: Scope): Review[] {
  if (all) return reviews;
  // Only reviews whose client has publicly named the city.
  if (city) return reviews.filter((review) => review.city === city);
  return reviews.filter((review) => (service ? review.services?.includes(service) : review.featured));
}

/**
 * Client video testimonial. The file is not requested until the visitor presses play
 * (preload="none"), so it does not slow the page down. Captions are part of the video.
 */
export function TestimonialVideo({ video }: { video: ProjectVideo }) {
  return (
    <figure className="proof-video">
      <video controls playsInline preload="none" poster={video.poster} width={video.width} height={video.height} aria-label={video.title}>
        <source src={video.src} type="video/mp4" />
        <a href={video.src}>Watch the video: {video.title}</a>
      </video>
      <figcaption>{video.title} · 2 min</figcaption>
      {video.transcript && (
        <details className="proof-transcript">
          <summary>Read the video transcript</summary>
          <p>{video.transcript}</p>
        </details>
      )}
    </figure>
  );
}

/**
 * Real project gallery. A service page shows that service's photos, a city page shows the
 * featured photos of projects in that city, the homepage shows the featured photos, and the projects page shows everything. Renders nothing when empty.
 */
export function ProjectGallerySection({ service, city, all, heading, moreLink = false }: Scope & { heading: string; moreLink?: boolean }) {
  const items = projects
    .map((project) => ({ project, photos: photosFor(project, { service, city, all }) }))
    .filter((item) => item.photos.length > 0);
  if (!items.length) return null;
  return (
    <section className="proof-section" id="projects-gallery" aria-labelledby="projects-gallery-title">
      <p className="eyebrow">Completed by FORMA</p>
      <h2 id="projects-gallery-title">{heading}</h2>
      {items.map(({ project, photos }) => (
        <article key={project.title}>
          <h3>{project.title}</h3>
          <p>{project.scope}</p>
          <div className="proof-photos">
            {photos.map((photo) => (
              <figure key={photo.src}>
                <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" loading="lazy" />
                <figcaption>{photo.caption} · {project.city}, CA</figcaption>
              </figure>
            ))}
          </div>
        </article>
      ))}
      {moreLink && <p className="proof-more"><Link href="/projects">See the full project and client video</Link></p>}
    </section>
  );
}

function groupByClient(items: Review[]): Review[][] {
  const groups = new Map<string, Review[]>();
  for (const review of items) {
    const key = `${review.author}|${review.source}`;
    groups.set(key, [...(groups.get(key) ?? []), review]);
  }
  return [...groups.values()];
}

/** Real client testimonials, with the video where one exists. Renders nothing when empty. */
export function ReviewsSection({ service, city, all, heading, withVideo = false, moreLink = false }: Scope & { heading: string; withVideo?: boolean; moreLink?: boolean }) {
  const items = reviewsFor({ service, city, all });
  if (!items.length) return null;
  const video = withVideo ? projects.find((project) => project.video)?.video : undefined;
  return (
    <section className="proof-section" id="reviews" aria-labelledby="reviews-title">
      <p className="eyebrow">In our clients&apos; words</p>
      <h2 id="reviews-title">{heading}</h2>
      {video && <TestimonialVideo video={video} />}
      {/* One card per client. Several quotes from the same client share one card and one name. */}
      <div className="proof-grid">
        {groupByClient(items).map((group) => (
          <figure className="proof-card" key={`${group[0].author}-${group[0].source}`}>
            {group[0].rating && <p className="proof-stars" role="img" aria-label={`${group[0].rating} out of 5 stars`}>{"★".repeat(group[0].rating)}</p>}
            {group.map((review) => <blockquote key={review.text}>&ldquo;{review.text}&rdquo;</blockquote>)}
            <figcaption><strong>{group[0].author}</strong>{group[0].city && <> · {group[0].city}, CA</>} · {group[0].source}</figcaption>
          </figure>
        ))}
      </div>
      <div className="proof-more proof-social-links"><a className="social-brand-link" href={business.yelp} target="_blank" rel="noopener noreferrer"><SocialBrandIcon brand="yelp"/>Find FORMA on Yelp</a><a className="social-brand-link" href={business.googleMapsUrl} target="_blank" rel="noopener noreferrer"><SocialBrandIcon brand="google"/>Read Google reviews</a><a className="social-brand-link" href={business.instagram} target="_blank" rel="noopener noreferrer"><SocialBrandIcon brand="instagram"/>Instagram</a></div>
      {moreLink && <p className="proof-more"><Link href="/projects">See our work and client reviews</Link></p>}
    </section>
  );
}

/** VideoObject schema for pages where the testimonial video is visible. */
export function videoSchema(pageUrl: string) {
  return projects
    .filter((project) => project.video)
    .map((project) => ({
      "@type": "VideoObject",
      "@id": `${pageUrl}#testimonial-video`,
      name: project.video!.title,
      description: project.video!.description,
      thumbnailUrl: `${siteUrl}${project.video!.poster}`,
      contentUrl: `${siteUrl}${project.video!.src}`,
      uploadDate: project.video!.uploadDate,
      duration: project.video!.duration,
      ...(project.video!.transcript ? { transcript: project.video!.transcript } : {}),
    }));
}

/**
 * Review schema for the star-rated reviews visible on a page. Testimonials without a real
 * star rating are shown on the page but never marked up as rated reviews.
 */
export function reviewSchema(service?: string) {
  return reviewsFor({ service })
    .filter((review) => typeof review.rating === "number")
    .map((review) => ({
      "@type": "Review",
      author: { "@type": "Person", name: review.author },
      ...(review.date ? { datePublished: review.date } : {}),
      reviewBody: review.text,
      reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5 },
    }));
}
