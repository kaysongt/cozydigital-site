import type { Metadata } from "next";
import Link from "next/link";
import ContractorDemo from "./contractor-demo";
import styles from "./contractors.module.css";

const title = "Websites & Contractor Workflows | Cozy Digital";
const description = "Get more organized from the first estimate request to the final job receipt. Cozy Digital builds websites, booking flows, estimating and field-to-office tools for contractors.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://cozydigital.org/contractors/" },
  openGraph: {
    title, description, url: "https://cozydigital.org/contractors/",
    type: "website", images: [{ url: "/contractors/contractor.webp", alt: "Illustrative image of a contractor reviewing his work." }],
  },
};

const capabilities = [
  ["01", "Get the right inquiries", "Give prospective customers a clear way to request an estimate and tell you the project type, location and timeline before you call."],
  ["02", "Keep job costs in view", "Give your crew a simple way to record receipt photos and expenses on the right project so the office has the details."],
  ["03", "Build clearer estimates", "Organize the scope, labor and materials in a single estimate. Create a client-facing view without sharing internal costs."],
  ["04", "Manage the next step", "Request walkthroughs, organize leads and build follow-up around how your team actually operates."],
];

function CallLink() {
  return <Link className={styles.cta} href="/cozy-booking/#schedule">Book your free strategy call <span aria-hidden="true">↗</span></Link>;
}

export default function ContractorsPage() {
  return <main className={styles.page} data-contractor-landing>
    <section className={styles.hero} aria-labelledby="contractor-title">
      <div className={styles.heroInner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}><span className={styles.dot} /> COZY DIGITAL / FOR CONTRACTORS</p>
          <h1 id="contractor-title">Run jobs.<br /><span>Not paperwork.</span></h1>
          <p className={styles.lead}>Custom websites and tools that connect your crew, your office and your next customer.</p>
          <CallLink />
          <p className={styles.micro}>Free 30-minute conversation. No software commitment.</p>
          <a href="#workflow" className={styles.textLink}>Try the sample workflow <span aria-hidden="true">↓</span></a>
        </div>
        <div className={styles.visual}>
          <img src="/contractors/contractor.webp" alt="Illustrative photograph of a contractor reviewing a clipboard at a renovation site" width={700} height={933} fetchPriority="high" />
          <div className={styles.heroBadge}><span>01 / FIELD TO OFFICE</span><strong>One job. One record.</strong><p>Receipts · estimates · bookings</p></div>
          <span className={styles.photoCredit}>Illustrative imagery</span>
        </div>
      </div>
    </section>
    <section className={styles.problems} aria-labelledby="capabilities-heading">
      <div className={styles.wrap}>
        <div className={styles.headingRow}>
          <div><p className={styles.eyebrow}>BUILT AROUND YOUR BUSINESS</p><h2 id="capabilities-heading">Less chasing.<br />More building.</h2></div>
          <p>Start where you're losing time. We work with you to decide what belongs in your website, what belongs in your office tools, and what can be connected.</p>
        </div>
        <div className={styles.capabilities}>{capabilities.map(([num, heading, body]) =>
          <article key={num}><span>{num}</span><h3>{heading}</h3><p>{body}</p></article>)}</div>
      </div>
    </section>
    <section className={styles.demoSection} id="workflow" aria-labelledby="workflow-title">
      <div className={styles.wrap}>
        <p className={styles.eyebrow}>TRY IT YOURSELF</p>
        <h2 id="workflow-title">From jobsite to office.</h2>
        <p className={styles.sectionIntro}>Explore a small interactive sample of the workflows we can build. Use the example data to add a receipt, adjust an estimate or qualify a walkthrough request.</p>
        <ContractorDemo />
      </div>
    </section>
    <section className={styles.videoSection} aria-labelledby="video-title">
      <div className={styles.wrap}>
        <div className={styles.videoGrid}>
          <div className={styles.videoCopy}><p className={styles.eyebrow}>30 SECOND SERVICE DEMO</p><h2 id="video-title">See the whole idea in half a minute.</h2><p>From loose receipts to a clear job record. A quick look at how we approach contractor workflows.</p><p className={styles.videoNote}>Original Cozy Digital concept using fictional data. The on-screen text explains the workflow; audio is instrumental.</p><CallLink /></div>
          <video className={styles.video} width="720" height="1280" controls playsInline preload="metadata" poster="/contractors/video-poster.webp" aria-label="Thirty-second contractor operations service demo"><source src="/contractors/field-operations.mp4" type="video/mp4" />Your browser does not support video. <a href="/contractors/field-operations.mp4">Download the demo.</a></video>
        </div>
      </div>
    </section>
    <section className={styles.last} aria-labelledby="next-title"><div className={styles.wrap}><p className={styles.eyebrow}>WORK DIRECTLY WITH THE FOUNDERS</p><h2 id="next-title">Tell us how your crew works.</h2><p>Quincy and Kayson will walk through the process with you, identify a practical first project and agree on scope before any build starts.</p><CallLink /></div></section>
  </main>;
}
