import { ConsultationHeroAside } from "../consultation-hero";
import Link from "next/link";
import { pageMetadata, serializeJsonLd, webPageSchema, breadcrumbSchema } from "../seo";
import { CoverImage } from "../cover-image";
import { Navigation } from "../site-interactions";
import { SeoFooter } from "../seo-footer";
import { services } from "../site-data";

export const metadata = pageMetadata("San Jose Remodeling Services | FORMA Design + Build", "Kitchen and bathroom remodeling, home additions, landscaping and painting in San Jose from a licensed design-build contractor. Free consultation.", "/services");

export default function ServicesPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { ...webPageSchema("San Jose Remodeling Services | FORMA Design + Build", "Kitchen and bathroom remodeling, home additions, landscaping and painting in San Jose and the South Bay.", "/services", "CollectionPage"), mainEntity: { "@id": "https://formadpb.com/services#service-list" } },
      breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }]),
      {
        "@type": "ItemList",
        "@id": "https://formadpb.com/services#service-list",
        name: "FORMA Design + Build services",
        itemListElement: services.map((service, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: service.title,
          url: `https://formadpb.com/services/${service.slug}`,
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />
      <Navigation localConsultation />
      <main id="main-content" className="content-page">
        <section className="content-hero">
          <div>
            <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Services</span></nav>
            <p className="eyebrow">South Bay remodeling services</p>
            <h1>Home remodeling services in San Jose</h1>
            <p>Explore the planning and construction considerations behind each FORMA service. Every project begins with the property, the people who live there and a clear understanding of the scope.</p>
            <Link className="button button-primary" href="#consultation">Book a free consultation</Link>
          </div>
          <ConsultationHeroAside sourcePath={"/services"}>
          <figure>
            <CoverImage src="/images/hero-indoor-outdoor.webp" alt="Kitchen opening to a California courtyard through wide glass doors (design inspiration)" sizes="(max-width: 900px) 100vw, 45vw" priority />
            <figcaption>Design inspiration · South Bay living</figcaption>
          </figure>
          </ConsultationHeroAside>
        </section>

        <section className="planning-context">
          <h2>Choose the scope before the finishes</h2>
          <p>Start with the rooms or outdoor areas you want to improve, then identify the layout, utility and preparation work involved. Our <Link href="/remodeling-planning-guide">home remodeling planning guide</Link> explains how to compare proposals and prepare for a consultation. See our <Link href="/service-areas">South Bay service areas</Link> for the cities we serve.</p>
        </section>

        <section className="content-index" aria-labelledby="service-index-title">
          <div className="content-heading">
            <p className="eyebrow">Full-service capabilities</p>
            <h2 id="service-index-title">Choose a project type.</h2>
          </div>
          <div className="content-card-grid">
            {services.map((service) => (
              <article key={service.slug}>
                <span>{service.number}</span>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
                <Link href={`/services/${service.slug}`}>{service.title} in San Jose</Link>
              </article>
            ))}
          </div>
        </section>
      </main>
      <SeoFooter localConsultation />
    </>
  );
}
