import type { MetadataRoute } from "next";
import { guides } from "./guide-content";
import { cities, services } from "./site-data";
import { team, teamPath } from "./team-data";

const origin = "https://formadpb.com";
// Date of the last content change to the service, city and hub pages. Update it when they change.
const contentUpdated = "2026-11-28";
const projectContentUpdated = "2026-12-13";
const updatedServiceSlugs = new Set(["bathroom-remodeling", "home-additions"]);
const updatedCitySlugs = new Set(["palo-alto", "sunnyvale"]);

// Indexable pages only. /privacy-policy and /terms-of-use are noindex and are left out.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${origin}/`, lastModified: contentUpdated, changeFrequency: "monthly", priority: 1 },
    { url: `${origin}/team` },
    ...team.map((person) => ({url: origin + teamPath(person.slug)})),
    { url: `${origin}/services`, lastModified: contentUpdated, changeFrequency: "monthly", priority: 0.9 },
    ...services.map((service) => ({
      url: `${origin}/services/${service.slug}`,
      lastModified: updatedServiceSlugs.has(service.slug) ? projectContentUpdated : contentUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    { url: `${origin}/projects`, lastModified: projectContentUpdated, changeFrequency: "monthly", priority: 0.8 },
    { url: `${origin}/projects/san-jose-whole-home-remodel`, lastModified: projectContentUpdated },
    { url: `${origin}/service-areas`, lastModified: contentUpdated, changeFrequency: "monthly", priority: 0.8 },
    ...cities.map((city) => ({
      url: `${origin}/service-areas/${city.slug}`,
      lastModified: updatedCitySlugs.has(city.slug) ? projectContentUpdated : contentUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${origin}/remodeling-planning-guide`, lastModified: contentUpdated, changeFrequency: "monthly", priority: 0.7 },
    { url: `${origin}/guides`, lastModified: contentUpdated, changeFrequency: "monthly", priority: 0.6 },
    ...guides.map((guide) => ({
      url: `${origin}/guides/${guide.slug}`,
      lastModified: guide.dateModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
