import { business, siteUrl } from "./business";

export const team = [
  {
    slug: "avihou-avraham",
    name: "Avihou Avraham",
    firstName: "Avihou",
    phone: "+13239755574",
    phoneDisplay: "+1 (323) 975-5574",
    email: "Avihou@formadpb.com",
    intro: "Meet Avihou, a partner at FORMA Design + Build and a direct point of contact for homeowners planning their next remodeling project.",
    bio: "As part of FORMA’s design-build team, Avihou brings construction experience to the conversation about your home. Connect with him to discuss your ideas, explore the next steps and learn how FORMA can help take your project from planning to construction.",
  },
  {
    slug: "avnet-josef",
    name: "Avnet Josef",
    firstName: "Avnet",
    phone: "+12399617778",
    phoneDisplay: "+1 (239) 961-7778",
    email: "Avnet@formadpb.com",
    intro: "Meet Avnet, a partner at FORMA Design + Build and a direct point of contact for homeowners looking to transform their living spaces.",
    bio: "Avnet is part of FORMA’s team with a background in the U.S. construction industry. Reach out to talk through your remodeling goals, ask about the design-build process and find a practical starting point for your home project.",
  },
] as const;

export type TeamMember = (typeof team)[number];
export const teamPath = (slug: string) => `/team/${slug}`;
export const memberImage = (slug: string) => `/images/team/${slug}.webp`;
export const memberUrl = (slug: string) => siteUrl + teamPath(slug);
export const businessProfiles = [
  { name: "Google Business Profile", detail: "Reviews, directions & business information", href: business.googleMapsUrl, icon: "google" },
  { name: "Instagram", detail: "@formadpb", href: business.instagram, icon: "instagram" },
  { name: "Yelp", detail: "Visit our business listing", href: business.yelp, icon: "yelp" },
] as const;
