import Link from "next/link";
import { SocialBrandIcon } from "./social-brand-icon";
import Image from "next/image";
import { business } from "./business";
import { cities, services } from "./site-data";

const cityPairs = [0, 2, 4, 6].map((index) => cities.slice(index, index + 2));

export function SeoFooter({ home = false, localConsultation = false }: { home?: boolean; localConsultation?: boolean }) {
  return (
    <footer>
      <div className="footer-top">
        <Image
          src="/images/forma-logo-transparent.webp"
          alt="FORMA Design + Build"
          width={240}
          height={60}
          loading="lazy"
        />
        <p>Thoughtful design. Coordinated construction. Homes made for South Bay living.</p>
        {home ? <a href="#top">Back to top</a> : <Link href={localConsultation || home ? "#consultation" : "/#consultation"}>Book a free consultation</Link>}
      </div>
      <div className="footer-links">
        <div>
          <strong>Services</strong>
          {services.map((service) => (
            <Link href={`/services/${service.slug}`} key={service.slug}>
              {service.title}
            </Link>
          ))}
          <Link href="/services">All Services</Link>
        </div>
        <div>
          <strong>Explore</strong>
          <Link href="/#about">About FORMA</Link>
          <Link href="/team">Meet Our Team</Link>
          <Link href="/projects">Projects + Reviews</Link>
          <Link href="/service-areas">Service Areas</Link>
          <Link href="/remodeling-planning-guide">Remodeling Planning Guide</Link>
          <Link href="/guides">Remodeling Guides</Link>
          <Link href="/#approach">Our Approach</Link>
          <Link href={localConsultation || home ? "#consultation" : "/#consultation"}>Book a Free Consultation</Link>
        </div>
        <div>
          <strong>South Bay</strong>
          {cityPairs.map((pair) => (
            <span key={pair[0].slug}>
              <Link href={`/service-areas/${pair[0].slug}`}>{pair[0].name}</Link>
              {" · "}
              <Link href={`/service-areas/${pair[1].slug}`}>{pair[1].name}</Link>
            </span>
          ))}
        </div>
        <div>
          <strong>Contact</strong>
          <address>
            <span>{business.street}</span>
            <span>{business.city}, {business.region} {business.postalCode}</span>
          </address>
          <a href={`tel:${business.phoneE164}`}>{business.phoneDisplay}</a>
          <a href={`mailto:${business.email}`}>{business.email}</a>
          <nav className="footer-social" aria-label="Find FORMA online">
            <a className="social-brand-link" href={business.instagram} target="_blank" rel="noopener noreferrer"><SocialBrandIcon brand="instagram"/><span>Instagram @formadpb</span></a>
            <a className="social-brand-link" href={business.googleMapsUrl} target="_blank" rel="noopener noreferrer"><SocialBrandIcon brand="google"/><span>Google Business Profile</span></a>
            <a className="social-brand-link" href={business.yelp} target="_blank" rel="noopener noreferrer"><SocialBrandIcon brand="yelp"/><span>Yelp</span></a>
          </nav>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 FORMA Design + Build</span>
        <a href={business.licenseUrl} target="_blank" rel="noopener noreferrer">
          CSLB License #{business.license} · B General Building
        </a>
        <nav aria-label="Legal">
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms-of-use">Terms of Use</Link>
        </nav>
      </div>
    </footer>
  );
}
