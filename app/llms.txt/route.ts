import { business, serviceAreaNames, siteUrl } from "../business";
import { guides } from "../guide-content";
import { cities, services } from "../site-data";

export const dynamic = "force-static";

// Plain-text summary of the site for AI assistants and answer engines (llmstxt.org format).
export function GET() {
  const lines = [
    `# ${business.name}`,
    "",
    `> Licensed design-build general contractor in ${business.city}, ${business.region} (California contractor license #${business.license}, ${business.licenseClass}). Kitchen and bathroom remodeling, home additions and ADUs, landscaping and painting in ${serviceAreaNames.join(", ")}.`,
    "",
    `Address: ${business.street}, ${business.city}, ${business.region} ${business.postalCode}. Phone: ${business.phoneDisplay}. Email: ${business.email}.`,
    "",
    "## Services",
    ...services.map((service) => `- [${service.title} in San Jose](${siteUrl}/services/${service.slug}): ${service.text}`),
    "",
    "## Service areas",
    ...cities.map((city) => `- [Home remodeling in ${city.name}](${siteUrl}/service-areas/${city.slug}): ${city.description}`),
    "",
    "## Guides",
    `- [Home remodeling planning guide](${siteUrl}/remodeling-planning-guide): scope, proposals, permits and consultation checklists.`,
    ...guides.map((guide) => `- [${guide.title}](${siteUrl}/guides/${guide.slug}): ${guide.summary}`),
    "",
    "## Proof",
    `- [Projects and client reviews](${siteUrl}/projects): photos of completed work and a client video with transcript.`,
    `- [License record at the CSLB](${business.licenseUrl})`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
