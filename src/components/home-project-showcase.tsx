"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "@/app/home.module.css";

const projects = [
  {
    name: "Contractor workspace",
    category: "Operations tools · Interactive sample",
    address: "cozydigital.org/contractors",
    image: "/images/client-proof/contractor-workspace-sample.webp",
    alt: "Fictional contractor workspace showing field receipts, estimating and walkthrough tools alongside a sample job cost.",
    width: 1190, height: 645, mode: "contain",
    href: "/contractors/",
    link: "Try the demo",
  },
  {
    name: "A E Talley Construction",
    category: "Project operations · App demo",
    address: "A E Talley / Demo workspace",
    image: "/images/client-proof/ae-talley-jobs-demo-2026-12-23.webp",
    alt: "A E Talley’s demo job management app showing fictional jobs, stages, next steps, crew owners and sample estimate values.",
    width: 1360, height: 675, mode: "contain",
    href: "/work/#ae-talley",
    link: "View project",
  },
  {
    name: "Creek Health",
    category: "Care inquiries · Website",
    address: "creekhomehealth.com",
    image: "/images/client-proof/creek-health-homepage-2026-12-23.webp",
    alt: "Creek Home Health’s public homepage with its teal branding, family-centered care information, contact action and illustrative photo.",
    width: 1333, height: 757, mode: "top",
    href: "/work/#creek-health",
    link: "View project",
  },
  {
    name: "Zoe Life",
    category: "Resource library · Website",
    address: "zoelifehub.com",
    image: "/images/client-proof/zoe-life-homepage-2026-11-13.jpg",
    alt: "Zoe Life homepage redesigned by Cozy Digital, with an introduction and a portrait of the founders.",
    width: 1440, height: 1080, mode: "top",
    href: "/work/#zoe-life",
    link: "View project",
  },
  {
    name: "Dear Pastor’s Wife",
    category: "Giving & resources · Website",
    address: "dearpastorswife.org",
    image: "/images/client-proof/dear-pastors-wife-site.png",
    alt: "Dear Pastor’s Wife public ministry website with navigation for resources, community and giving.",
    width: 1200, height: 900, mode: "top",
    href: "/work/#dear-pastors-wife",
    link: "View project",
  },
  {
    name: "Dr. Alicia Watkins",
    category: "Booking & commerce · Website",
    address: "draliciawatkins.com",
    image: "/images/client-proof/dr-alicia-homepage-2026-10-17.webp",
    alt: "Dr. Alicia Watkins public website featuring therapy, coaching and retreat offerings.",
    width: 1173, height: 751, mode: "top",
    href: "/work/#dr-alicia-watkins",
    link: "View project",
  },
  {
    name: "Dr. Boyce Watkins",
    category: "AI-assisted video · Storytelling",
    address: "Cozy Digital / Selected films",
    image: "/videos/selected-work/ninja-fighting.jpg",
    alt: "A still from a cinematic financial storytelling concept featuring Dr. Boyce in a warmly lit dojo.",
    width: 1280, height: 720, mode: "cover",
    href: "/work/#ai-video",
    link: "View films",
  },
  {
    name: "Essential Massage by Mesha",
    category: "Appointment requests · Website",
    address: "Essential Massage by Mesha",
    image: "/images/client-proof/mesha-homepage-2026-10-17.webp",
    alt: "Essential Massage by Mesha public website with massage services and appointment request information.",
    width: 1173, height: 751, mode: "top",
    href: "/work/#essential-massage",
    link: "View project",
  },
] as const;

const intervalMs = 6500;

export default function HomeProjectShowcase() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(true);
  const project = projects[index];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!media.matches);
    const onPreference = () => { if (media.matches) setPlaying(false); };
    const onVisibility = () => setVisible(!document.hidden);
    onVisibility();
    media.addEventListener("change", onPreference);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      media.removeEventListener("change", onPreference);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (!playing || hovered || !visible) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % projects.length), intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, hovered, visible]);

  function move(direction: number) {
    setPlaying(false);
    setIndex((current) => (current + direction + projects.length) % projects.length);
  }

  return (
    <figure
      className={styles.featured}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects"
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        // Keyboard focus entering the carousel stops automatic rotation until explicit Play.
        if (!event.currentTarget.contains(event.relatedTarget) && event.target.matches(":focus-visible")) setPlaying(false);
      }}
    >
      <div className={styles.window}>
        <div className={styles.windowBar} aria-hidden="true">
          <span className={styles.dots}><i /><i /><i /></span>
          <span className={styles.windowAddress}>{project.address}</span>
          <span className={styles.barSpacer} />
        </div>
        <div className={styles.capture} data-project-preview>
          {projects.map((item, i) => (
            <div key={item.name} hidden={i !== index} className={styles.projectSlide} data-mode={item.mode}>
              <Image
                src={item.image}
                alt={item.alt}
                width={item.width}
                height={item.height}
                sizes="(max-width: 600px) 92vw, (max-width: 1040px) 90vw, 920px"
                {...(i === 0 ? { priority: true } : { loading: i === index || i === (index + 1) % projects.length || i === (index + projects.length - 1) % projects.length ? "eager" as const : "lazy" as const })}
              />
            </div>
          ))}
        </div>
      </div>
      <figcaption className={styles.showcaseCaption}>
        <div className={styles.projectDetails} aria-live={playing ? "off" : "polite"} aria-atomic="true">
          <strong data-featured-project-name>{project.name}</strong>
          <span>{project.category}</span>
        </div>
        <div className={styles.projectControls} role="group" aria-label="Project carousel controls">
          <button type="button" className={styles.rotationButton} onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause project rotation" : "Play project rotation"}>
            {playing ? "Pause" : "Play"}
          </button>
          <button type="button" onClick={() => move(-1)} aria-label="Previous project">‹</button>
          <span className={styles.projectCount} aria-label={`Project ${index + 1} of ${projects.length}`}>{String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>
          <button type="button" onClick={() => move(1)} aria-label="Next project">›</button>
        </div>
          <Link className={styles.projectLink} href={project.href} aria-label={project.link + ": " + project.name}>{project.link} <span aria-hidden="true">↗</span></Link>
      </figcaption>
    </figure>
  );
}
