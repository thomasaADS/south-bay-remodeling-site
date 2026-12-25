import Image from "next/image";
import { SocialBrandIcon } from "../../social-brand-icon";
import Link from "next/link";
import { notFound } from "next/navigation";
import { business, businessId, siteUrl } from "../../business";
import { breadcrumbSchema, pageMetadata, serializeJsonLd, webPageSchema } from "../../seo";
import { SeoFooter } from "../../seo-footer";
import { Navigation } from "../../site-interactions";
import { team, memberImage, memberUrl, teamPath, businessProfiles } from "../../team-data";
import { TeamIcon } from "../team-icons";
import { ShareCard } from "../share-card";
import "../team.css";

type Props = { params: Promise<{ member: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return team.map((person)=>({member:person.slug})); }
export async function generateMetadata({params}:Props) {
  const {member}=await params;
  const match=team.find(entry=>entry.slug===member);
  if(!match) return {};
  const meta = pageMetadata(`${match.name} | FORMA Design + Build`,`Connect with ${match.name}, partner at FORMA Design + Build in San Jose. View their profile, call, send a text, email or save their contact.`,teamPath(match.slug),{image:memberImage(match.slug)});
  return {...meta, openGraph: {...meta.openGraph, images: [{url:memberImage(match.slug), alt:`${match.name}, FORMA Design + Build partner`}]}};
}

export default async function MemberPage({params}:Props) {
  const {member}=await params;
  const person=team.find(entry=>entry.slug===member);
  if(!person) notFound();
  const path=teamPath(person.slug), url=memberUrl(person.slug);
  const title=`${person.name} | FORMA Design + Build`;
  const data={"@context":"https://schema.org","@graph":[
    {...webPageSchema(title,person.intro,path,"ProfilePage"),mainEntity:{"@id":url+"#person"}},
    breadcrumbSchema([{name:"Home",path:"/"},{name:"Our team",path:"/team"},{name:person.name,path}]),
    {"@type":"Person","@id":url+"#person",name:person.name,jobTitle:"Partner",description:person.intro,url,image:siteUrl+memberImage(person.slug),worksFor:{"@id":businessId},telephone:person.phone,email:person.email}
  ]};
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(data)}}/>
    <Navigation/>
    <main id="main-content" className="team-page member-page">
      <section className="member-opening">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/team">Our team</Link><span>/</span><span aria-current="page">{person.name}</span></nav>
        <div className="member-card">
          <div className="member-portrait"><Image src={memberImage(person.slug)} alt={person.name + ", FORMA Design + Build partner"} fill sizes="(max-width: 820px) 100vw, 42vw" priority/><span className="member-brand">FORMA<br/><small>DESIGN + BUILD</small></span></div>
          <div className="member-details">
            <p className="eyebrow">Partner · FORMA Design + Build</p>
            <h1>{person.name}</h1>
            <p className="member-intro">{person.intro}</p>
            <div className="member-contact-buttons">
              <a className="member-action member-action-primary" href={`tel:${person.phone}`}><TeamIcon name="phone"/><span><strong>Call me</strong><small>{person.phoneDisplay}</small></span><TeamIcon name="arrow"/></a>
              <a className="member-action" href={`sms:${person.phone}`}><TeamIcon name="sms"/><span><strong>Send me a text</strong><small>Open your SMS app</small></span><TeamIcon name="arrow"/></a>
              <a className="member-action" href={`mailto:${person.email}`}><TeamIcon name="email"/><span><strong>Send an email</strong><small>{person.email}</small></span><TeamIcon name="arrow"/></a>
              <a className="member-action" download href={`/contact/${person.slug}.vcf`}><TeamIcon name="contact"/><span><strong>Save my contact</strong><small>Download contact card (.vcf)</small></span><TeamIcon name="arrow"/></a>
            </div>
            <p className="member-license">FORMA Design + Build · CSLB #{business.license}</p>
          </div>
        </div>
      </section>
      <section className="team-trust member-bottom">
        <div><p className="eyebrow">A little about me</p><h2>Experience you can build on.</h2><p>{person.bio}</p><p>FORMA’s partners have a decade of experience in the U.S. construction industry. Our team takes a connected approach to residential remodeling throughout the Bay Area.</p><div className="team-trust-links"><Link href="/team">Meet the FORMA team <TeamIcon name="arrow"/></Link><Link href="/projects">View our completed work <TeamIcon name="arrow"/></Link><Link href="/#consultation">Book a free consultation <TeamIcon name="arrow"/></Link></div></div>
        <div>
          <div className="team-social-panel"><h3>Connect with FORMA</h3>{businessProfiles.map(profile=><a href={profile.href} key={profile.name} target="_blank" rel="noopener noreferrer"><span className="team-social-icon"><SocialBrandIcon brand={profile.icon}/></span><span><strong>{profile.name}</strong><small>{profile.detail}</small></span><TeamIcon name="arrow"/></a>)}</div>
          <div className="team-qr-box"><div><h3>Share my contact card</h3><p>Scan to open this profile on another phone.</p><ShareCard name={person.name} url={url}/><a className="team-copy-url" href={url}>{url.replace("https://","")}</a></div><Image src={`/images/team/${person.slug}-qr.svg`} alt={`QR code linking to ${person.name}'s contact card`} width={144} height={144} unoptimized /></div>
        </div>
      </section>
    </main>
    <SeoFooter/>
  </>;
}
