import Link from "next/link";
import { SocialStampLinks } from "./social-brand-icon";
import Image from "next/image";
import type { ReactNode } from "react";
import { CompactConsultation } from "./compact-consultation";
import { business } from "./business";
import { projects, reviews } from "./proof";
import "./consultation-hero.css";

export function ConsultationHeroAside({ sourcePath, projectType, children }: { sourcePath: string; projectType?: string; children: ReactNode }) {
  const project = projects[0];
  const photo = project.photos.find((item) => item.featured)!;
  const review = reviews.find((item) => item.source === "Google review");
  const reviewsUrl = `https://www.google.com/maps/search/?api=1&query=FORMA%20Design%20%2B%20Build%20San%20Jose&query_place_id=${business.googlePlaceId}`;
  return <div className="consultation-hero-aside">
    <div id="consultation" className="compact-consultation-anchor">
      <CompactConsultation sourcePath={sourcePath} projectType={projectType} />
      <div className="compact-proof">
        <p>California contractor license · CSLB #{business.license}</p>
        {review && <blockquote className="compact-review"><p>{review.text}</p><cite>{review.author} · Google review (business-wide)</cite></blockquote>}
        <div className="compact-social-links"><SocialStampLinks googleHref={reviewsUrl}/><Link href="/team" className="compact-team-link">Meet our team</Link></div>
        <Link className="compact-project" href="/projects/san-jose-whole-home-remodel">
          <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="88px" />
          <span><strong>Completed South Bay project</strong><br />{project.title} · View project</span>
        </Link>
      </div>
    </div>
    {children}
  </div>;
}
