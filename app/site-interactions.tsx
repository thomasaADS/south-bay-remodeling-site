"use client";

import Link from "next/link";
import { SocialBrandIcon } from "./social-brand-icon";

import Image from "next/image";
import { business } from "./business";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

const instagram = business.instagram;
const menu = [
  ["Services", "/services"],
  ["Projects", "/projects"],
  ["Our Team", "/team"],
  ["Home additions", "/services/home-additions"],
  ["Service areas", "/service-areas"],
  ["Planning guide", "/remodeling-planning-guide"],
  ["Guides", "/guides"],
  ["Our approach", "/#approach"],
];
// Shown on wide screens only, so the header never overflows on small laptops.
// These links stay in the mobile menu and the footer at every width.
const wideOnly = new Set(["/services/home-additions", "/remodeling-planning-guide", "/guides", "/#approach"]);

export function Navigation({ localConsultation = false }: { localConsultation?: boolean } = {}) {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  function closeMenu() {
    if (menuRef.current) menuRef.current.open = false;
  }
  // Close the mobile menu when the visitor taps or clicks anywhere outside it.
  useEffect(() => {
    function closeOnOutsidePress(event: PointerEvent) {
      const details = menuRef.current;
      if (details?.open && event.target instanceof Node && !details.contains(event.target)) details.open = false;
    }
    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, []);
  return (
    <header className="site-header">
      <Link
        className="brand"
        href="/"
        aria-label="FORMA Design + Build home"
        onClick={closeMenu}
      >
        <Image
          src="/images/forma-logo-transparent.webp"
          alt="FORMA Design + Build"
          width={200}
          height={50}
          priority
        />
      </Link>
      <nav className="desktop-nav" aria-label="Main menu">
        {menu.map(([label, href]) => (
          <Link key={href} href={href} className={wideOnly.has(href) ? "nav-wide-only" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <Link className="header-contact" href={localConsultation ? "#consultation" : "/#consultation"} onClick={closeMenu}>
        Book a free consultation
      </Link>
      <details
        className="mobile-menu"
        ref={menuRef}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            closeMenu();
            summaryRef.current?.focus();
          }
        }}
      >
        <summary ref={summaryRef}>
          Menu <span className="menu-symbol" aria-hidden="true" />
        </summary>
        <nav aria-label="Mobile menu">
          {menu.map(([label, href]) => (
            <Link key={href} href={href} onClick={closeMenu}>
              {label}
            </Link>
          ))}
          <Link href="/#about" onClick={closeMenu}>
            About FORMA
          </Link>
          <a
            className="social-brand-link"
            href={instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="FORMA on Instagram (opens in a new tab)"
            onClick={closeMenu}
          >
            <SocialBrandIcon brand="instagram"/> Instagram
          </a>
          <a className="social-brand-link" href={business.googleMapsUrl} target="_blank" rel="noopener noreferrer"><SocialBrandIcon brand="google"/>Google Business Profile</a>
          <a className="social-brand-link" href={business.yelp} target="_blank" rel="noopener noreferrer"><SocialBrandIcon brand="yelp"/>Yelp</a>
          <Link href={localConsultation ? "#consultation" : "/#consultation"} onClick={closeMenu}>
            Book a free consultation
          </Link>
        </nav>
      </details>
    </header>
  );
}

const stages = [
  {
    name: "Plan",
    number: "01",
    label: "Discover · Design · Prepare",
    title: "A clear idea. A considered plan.",
    text: "We begin with the way you live, your priorities and the potential of your property. Layouts, material choices and budget direction take shape together before the build.",
    points: [
      "Understand your goals and property",
      "Connect scope, design and budget direction",
      "Review engineering and permit needs",
    ],
  },
  {
    name: "Build",
    number: "02",
    label: "Coordinate · Construct · Refine",
    title: "The details become the space.",
    text: "The plan moves into construction with coordinated trades, attentive oversight and communication along the way. Design intent stays part of the conversation as the home takes shape.",
    points: [
      "Coordinate trades and project milestones",
      "Keep design decisions connected to the build",
      "Review progress and finish details",
    ],
  },
  {
    name: "Live",
    number: "03",
    label: "Review · Complete · Settle in",
    title: "A place that feels like you.",
    text: "The final details bring the whole idea together. We review the finish work and walk through the space, with attention to how each part will feel in everyday use.",
    points: [
      "Walk through the finished space together",
      "Review the final details",
      "Make room for your next chapter",
    ],
  },
];

export function ProjectJourney() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  function handleKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % stages.length;
    else if (event.key === "ArrowLeft")
      next = (index + stages.length - 1) % stages.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = stages.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }
  return (
    <div className="journey-interactive">
      <div className="journey-tabs" role="tablist" aria-label="Project journey">
        {stages.map((stage, index) => (
          <button
            key={stage.name}
            type="button"
            role="tab"
            id={`journey-tab-${index}`}
            aria-controls={`journey-panel-${index}`}
            aria-selected={active === index}
            tabIndex={active === index ? 0 : -1}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            onClick={() => setActive(index)}
            onKeyDown={(event) => handleKeys(event, index)}
          >
            <span>{stage.number}</span>
            {stage.name}
          </button>
        ))}
      </div>
      {stages.map((stage, index) => (
        <div
          className="journey-panel"
          role="tabpanel"
          id={`journey-panel-${index}`}
          aria-labelledby={`journey-tab-${index}`}
          hidden={active !== index}
          tabIndex={0}
          key={stage.name}
        >
          <div className="journey-number" aria-hidden="true">
            {stage.number}
            <span>{stage.name}.</span>
          </div>
          <div className="journey-copy">
            <p className="eyebrow">{stage.label}</p>
            <h3>{stage.title}</h3>
            <p>{stage.text}</p>
            <ul>
              {stage.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
