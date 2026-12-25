import Image from "next/image";
import { SocialBrandIcon } from "../social-brand-icon";
import Link from "next/link";
import { business, businessId, siteUrl } from "../business";
import { breadcrumbSchema, pageMetadata, serializeJsonLd, webPageSchema } from "../seo";
import { SeoFooter } from "../seo-footer";
import { Navigation } from "../site-interactions";
import { team, memberImage, memberUrl, teamPath, businessProfiles } from "../team-data";
import { TeamIcon } from "./team-icons";
import "./team.css";

const path = "/team";
const title = "Meet Our Team | FORMA Design + Build, San Jose";
const description = "Meet Avihou Avraham and Avnet Josef, partners at FORMA Design + Build. A decade of U.S. construction experience. Connect directly with our team.";
export const metadata = pageMetadata(title, description, path);

export default function TeamPage() {
  const data = { "@context": "https://schema.org", "@graph": [
    webPageSchema(title, description, path, "AboutPage"),
    breadcrumbSchema([{name:"Home",path:"/"},{name:"Our team",path}]),
    { "@type":"ItemList", "@id": siteUrl + path + "#people", itemListElement: team.map((person,index)=>({"@type":"ListItem",position:index+1,item:{"@type":"Person","@id":memberUrl(person.slug)+"#person",name:person.name,url:memberUrl(person.slug),image:siteUrl+memberImage(person.slug),worksFor:{"@id":businessId}}})) }
  ]};
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(data)}}/>
    <Navigation/>
    <main id="main-content" className="team-page">
      <section className="team-opening">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Our team</span></nav>
        <div className="team-opening-grid">
          <div><p className="eyebrow">The people behind FORMA</p><h1>Good homes start<br className="team-desktop-break"/> with good people.</h1></div>
          <div className="team-opening-copy"><p>Meet Avihou Avraham and Avnet Josef, partners at FORMA Design + Build. A decade of experience in the U.S. construction industry shapes our approach to residential remodeling throughout the Bay Area.</p><span>California licensed contractor · CSLB #{business.license}</span></div>
        </div>
        <div className="team-grid">
        {team.map((person) => <article className="team-card" key={person.slug}>
          <Link href={teamPath(person.slug)} className="team-card-photo" aria-label={`View ${person.name}'s profile`}>
            <Image src={memberImage(person.slug)} alt={person.name + ", FORMA Design + Build partner"} fill sizes="(max-width: 700px) 90vw, 45vw" />
          </Link>
          <div className="team-card-content"><div><p>Partner · FORMA Design + Build</p><h2><Link href={teamPath(person.slug)}>{person.name}</Link></h2></div>
          <Link className="team-card-arrow" href={teamPath(person.slug)} aria-label={`Open ${person.name}'s contact card`}><TeamIcon name="arrow"/></Link></div>
          <div className="team-card-links"><a href={`tel:${person.phone}`}><TeamIcon name="phone"/> Call</a><a href={`sms:${person.phone}`}><TeamIcon name="sms"/> Text</a><a href={`mailto:${person.email}`}><TeamIcon name="email"/> Email</a><Link href={teamPath(person.slug)}>View contact card</Link></div>
        </article>)}
        </div>
      </section>
      <section className="team-trust">
        <div><p className="eyebrow">Build with confidence</p><h2>One connected team.</h2><p>From kitchen and bathroom remodels to home additions and full-home renovations, FORMA brings design and construction together. Explore our completed work, or speak directly with a member of our team to start planning.</p><div className="team-trust-links"><Link href="/projects">Explore completed projects <TeamIcon name="arrow"/></Link><Link href="/services">Explore our services <TeamIcon name="arrow"/></Link><Link href="/#consultation">Book a free consultation <TeamIcon name="arrow"/></Link></div></div>
        <div className="team-social-panel"><h3>Explore FORMA online</h3>{businessProfiles.map((profile)=><a key={profile.name} href={profile.href} target="_blank" rel="noopener noreferrer"><span className="team-social-icon"><SocialBrandIcon brand={profile.icon}/></span><span><strong>{profile.name}</strong><small>{profile.detail}</small></span><TeamIcon name="arrow"/></a>)}</div>
      </section>
    </main>
    <SeoFooter/>
  </>;
}
