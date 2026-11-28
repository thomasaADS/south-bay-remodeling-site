import type { MetadataRoute } from "next";
import { guides } from "./guide-content";
import { cities, services } from "./site-data";

const origin = "https://formadpb.com";
// Date of the last content change to the service, city and hub pages. Update it when they change.
const contentUpdated = "2026-11-28";

// Indexable pages only. /privacy-policy and /terms-of-use are noindex and are left out.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${origin}/`, lastModified: contentUpdated, changeFrequency: "monthly", priority: 1 },
    { url: `${origin}/services`, lastModified: contentUpdated, changeFrequency: "monthly", priority: 0.9 },
    ...services.map((service) => ({
      url: `${origin}/services/${service.slug}`,
      lastModified: contentUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    { url: `${origin}/projects`, lastModified: contentUpdated, changeFrequency: "monthly", priority: 0.8 },
    { url: `${origin}/service-areas`, lastModified: contentUpdated, changeFrequency: "monthly", priority: 0.8 },
    ...cities.map((city) => ({
      url: `${origin}/service-areas/${city.slug}`,
      lastModified: contentUpdated,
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
