import Link from "next/link";
import type { Metadata } from "next";
import StrategyCallLink from "@/components/strategy-call-link";
import HomeProjectShowcase from "@/components/home-project-showcase";
import styles from "./home.module.css";

const title = "AI, Automation & Custom Business Systems | Cozy Digital";
const description = "Cozy Digital helps businesses implement AI, automate workflows, and build custom websites and software that improve everyday operations. Book a free strategy call.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://cozydigital.org/" },
  openGraph: { title, description, url: "https://cozydigital.org/" },
  twitter: { title, description },
};

export default function HomePage() {
  return (
    <main className={styles.home} data-minimal-home>
      <section className={styles.hero} aria-labelledby="home-heading">
        <div className={styles.intro}>
          <p className={styles.eyebrow}>AI implementation &amp; digital systems studio</p>
          <h1 id="home-heading">Better systems.<br />Less busywork.</h1>
          <p className={styles.lede}>
            We help businesses put AI, automation and custom software to work, from websites to everyday operations.
          </p>
          <StrategyCallLink className={styles.cta} />
          <p className={styles.note}>30 minutes. No obligation.</p>
        </div>
        <HomeProjectShowcase />
      </section>

      <section id="client-work" className={styles.proof} aria-labelledby="work-heading">
        <div id="zoe-life" className={styles.proofInner}>
          <p id="work-heading" className={styles.eyebrow}>A word from our client</p>
          <blockquote id="zoe-life-testimonial">
            <p>“They did an excellent job bringing our vision to life.”</p>
            <cite>Pastor Kemi Akinyemi, Zoe Life</cite>
          </blockquote>
          <Link className={styles.textLink} href="/work/#zoe-life-testimonial">Read the full testimonial <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <nav className={styles.more} aria-label="More from Cozy Digital">
        <Link href="/work/#client-work">Explore our work <span aria-hidden="true">↗</span></Link>
        <Link id="ai-video" href="/work/#ai-video">Watch our client films <span aria-hidden="true">↗</span></Link>
        <Link id="audit-form" href="/free-audit/#audit-form">Free website audit <span aria-hidden="true">↗</span></Link>
      </nav>
    </main>
  );
}
