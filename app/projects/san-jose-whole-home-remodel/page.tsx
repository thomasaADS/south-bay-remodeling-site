import Image from "next/image";
import Link from "next/link";
import { CoverImage } from "../../cover-image";
import { projects } from "../../proof";
import { breadcrumbSchema, pageMetadata, serializeJsonLd, webPageSchema } from "../../seo";
import { SeoFooter } from "../../seo-footer";
import { Navigation } from "../../site-interactions";

const path = "/projects/san-jose-whole-home-remodel";
const title = "Whole-Home Remodel in San Jose, CA | FORMA";
const description = "Tour a completed San Jose whole-home remodel by FORMA Design + Build: an open kitchen with an island, two updated bathrooms and refreshed living spaces.";
const project = projects.find((item) => item.city === "San Jose" && item.title === "Full-house remodel in San Jose")!;
const featured = project.photos.find((photo) => photo.src.endsWith("/san-jose-kitchen-remodel-island.webp"))!;
const gallery = project.photos.filter((photo) => [
  "/san-jose-kitchen-remodel-open-plan.webp",
  "/san-jose-bathroom-remodel-green-vanity.webp",
  "/san-jose-living-room-remodel.webp",
].some((file) => photo.src.endsWith(file)));

export const metadata = pageMetadata(title, description, path, { image: featured.src });

export default function SanJoseWholeHomeRemodel() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { ...webPageSchema(title, description, path), primaryImageOfPage: { "@type": "ImageObject", contentUrl: new URL(featured.src, "https://formadpb.com").href } },
      breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }, { name: "San Jose whole-home remodel", path }]),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <Navigation />
      <main id="main-content" className="content-page">
        <section className="content-hero">
          <div>
            <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/projects">Projects</Link><span>/</span><span aria-current="page">San Jose whole-home remodel</span></nav>
            <p className="eyebrow">Completed project · San Jose, CA</p>
            <h1>Whole-home remodel in San Jose</h1>
            <p>An open kitchen with a large island, two remodeled bathrooms and updated living spaces. Walk through the finished rooms and see how the homeowners describe the renovation.</p>
            <Link className="button button-primary" href="/#consultation">Book a free consultation</Link>
          </div>
          <figure>
            <CoverImage src={featured.src} alt={featured.alt} sizes="(max-width: 900px) 100vw, 45vw" priority />
            <figcaption>Completed FORMA project · San Jose, CA</figcaption>
          </figure>
        </section>
        <section className="service-planning" aria-labelledby="project-scope">
          <p className="eyebrow">The scope</p>
          <h2 id="project-scope">Kitchen, bathrooms and living spaces</h2>
          <p>The homeowners describe wanting a major renovation and a team that would listen before proposing work. The completed project includes a new kitchen, two remodeled bathrooms and updates to the living areas.</p>
          <div className="service-planning-grid">
            <article><h3>An island at the center of the kitchen</h3><p>The finished kitchen opens onto the dining area. A large island adds a work surface and an undermount sink, while glass-front cabinetry and built-in wine storage sit along the wall.</p></article>
            <article><h3>Two bathrooms with distinct finishes</h3><p>One bathroom pairs a green vanity with an oval backlit mirror and a glass-enclosed shower. Another features a floating wood vanity and pendant lights. See the different vanity, lighting and tile choices in the finished photos.</p></article>
            <article><h3>Updated living areas</h3><p>Wood flooring and recessed linear lighting are visible in the finished living room. The wide view shows the result beyond the kitchen and bathrooms.</p></article>
          </div>
        </section>
        <section className="service-planning" aria-labelledby="project-photos">
          <h2 id="project-photos">Photos of the finished remodel</h2>
          <div className="service-planning-grid">
            {gallery.map((photo) => <figure key={photo.src}><Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 900px) 100vw, 30vw" style={{ width: "100%", height: "auto" }} /><figcaption>{photo.caption} · San Jose, CA</figcaption></figure>)}
          </div>
          <p><Link href="/projects">See all project photos and watch the homeowners’ testimonial</Link>.</p>
        </section>
        <section className="service-planning" aria-labelledby="project-lessons">
          <h2 id="project-lessons">Planning a similar remodel?</h2>
          <p>Start by listing what needs to change in each room, then mark any decisions that affect more than one space. For instance, a new kitchen layout and bathroom fixture locations can both affect the plumbing scope. Ask for a written proposal that separates confirmed work from allowances and items that still need inspection.</p>
          <p>Read about <Link href="/services/kitchen-remodeling">kitchen remodeling</Link>, <Link href="/services/bathroom-remodeling">bathroom remodeling</Link>, or <Link href="/service-areas/san-jose">remodeling in San Jose</Link>. If you are comparing several scopes, use the <Link href="/remodeling-planning-guide">remodeling planning guide</Link> to prepare.</p>
          <Link className="button button-primary" href="/#consultation">Book a free consultation</Link>
        </section>
      </main>
      <SeoFooter />
    </>
  );
}
