"use client";

import { useState } from "react";
import styles from "./contractors.module.css";

const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
const jobs = [
  { name: "Kitchen renovation", place: "Naperville, IL", prior: 49000, budget: 127500, labor: 244000, materials: 187500, sub: 92000 },
  { name: "Basement finish", place: "Aurora, IL", prior: 82000, budget: 238000, labor: 384000, materials: 229000, sub: 147000 },
];
const receipts = [
  { name: "Hardware store", amount: 7532 },
  { name: "Lumber supply", amount: 12480 },
  { name: "Fasteners & fittings", amount: 3864 },
];
const demoTabs = ["Field receipts", "Estimate", "Walkthrough"] as const;
type DemoTab = (typeof demoTabs)[number];

export default function ContractorDemo() {
  const [tab, setTab] = useState<DemoTab>("Field receipts");
  const [job, setJob] = useState(0);
  const [receipt, setReceipt] = useState(0);
  const [saved, setSaved] = useState<Record<number, number[]>>({});
  const [extra, setExtra] = useState<Record<number, boolean>>({});
  const [projectType, setProjectType] = useState("Kitchen remodel");
  const [zip, setZip] = useState("60540");
  const [timing, setTiming] = useState("Next 1–3 months");
  const [slot, setSlot] = useState("Tuesday, 10 AM");
  const [request, setRequest] = useState<{projectType:string; zip:string; timing:string; slot:string} | null>(null);
  const [status, setStatus] = useState("");
  const active = jobs[job];
  const jobReceipts = saved[job] ?? [];
  const cost = active.prior + jobReceipts.reduce((sum, idx) => sum + receipts[idx].amount, 0);
  const estimate = active.labor + active.materials + active.sub + (extra[job] ? 27500 : 0);
  const attachReceipt = () => {
    if (jobReceipts.includes(receipt)) return;
    setSaved(prev => ({ ...prev, [job]: [...(prev[job] ?? []), receipt] }));
    setStatus("Sample receipt attached to " + active.name + ".");
  };
  const reset = () => {
    setTab("Field receipts"); setJob(0); setReceipt(0); setSaved({}); setExtra({});
    setProjectType("Kitchen remodel"); setZip("60540"); setTiming("Next 1–3 months"); setSlot("Tuesday, 10 AM"); setRequest(null); setStatus("Demo reset.");
  };
  return <div className={styles.demo}>
    <div className={styles.demoTop}>
      <div><span className={styles.demoLabel}>INTERACTIVE SAMPLE</span><h3>Contractor workspace</h3></div>
      <button type="button" className={styles.reset} onClick={reset}>Reset demo</button>
    </div>
    <div className={styles.tabRow} aria-label="Choose a sample workflow">
      {demoTabs.map((name, idx) => <button type="button" aria-pressed={tab === name} key={name} onClick={() => {setTab(name);setStatus("");}}><span>0{idx+1}</span>{name}</button>)}
    </div>
    <div className={styles.demoBody}>
      {tab !== "Walkthrough" && <div className={styles.jobRow}><label htmlFor="sample-job">Sample job</label><select id="sample-job" value={job} onChange={e => {setJob(Number(e.target.value));setStatus("");}}>{jobs.map((j,i)=><option key={j.name} value={i}>{j.name}</option>)}</select><span>{active.place}</span></div>}
      {tab === "Field receipts" && <div className={styles.demoGrid}>
        <section className={styles.actionPanel} aria-label="Attach a sample receipt">
          <img src="/contractors/receipt-capture.webp" alt="Illustration of a worker holding a receipt and phone" loading="lazy" width={420} height={560} />
          <div><p className={styles.demoLabel}>CREW VIEW</p><h4>Attach a receipt</h4><label htmlFor="sample-receipt">Choose a fictional receipt</label><select id="sample-receipt" value={receipt} onChange={e=>{setReceipt(Number(e.target.value));setStatus("");}}>{receipts.map((r,i)=><option key={r.name} value={i}>{r.name} — {money(r.amount)}</option>)}</select><button type="button" disabled={jobReceipts.includes(receipt)} onClick={attachReceipt} className={styles.demoButton}>{jobReceipts.includes(receipt) ? "Receipt already added" : "Attach sample receipt"}</button></div>
        </section>
        <section className={styles.resultPanel} aria-label="Sample job expenses">
          <p className={styles.demoLabel}>OFFICE VIEW / JOB COSTS</p>
          <h4>Cost to date</h4><div className={styles.total} aria-live="polite">{money(cost)}</div>
          <div className={styles.progress} role="progressbar" aria-label="Example materials budget used" aria-valuemin={0} aria-valuenow={Math.min(100,Math.round(cost/active.budget*100))} aria-valuemax={100}><span style={{width: Math.min(100,cost/active.budget*100)+"%"}} /></div>
          <p className={styles.smallMuted}>Example budget: {money(active.budget)}</p>
          <ul className={styles.rows}><li><span>Prior expenses</span><strong>{money(active.prior)}</strong></li>{jobReceipts.map(i=><li key={i}><span>{receipts[i].name}<small>Receipt attached</small></span><strong>{money(receipts[i].amount)}</strong></li>)}</ul>
        </section>
      </div>}
      {tab === "Estimate" && <div className={styles.demoGrid}>
        <section className={styles.resultPanel}><p className={styles.demoLabel}>OFFICE VIEW / ESTIMATE</p><h4>{active.name}</h4><ul className={styles.rows}>{[["Labor",active.labor],["Materials",active.materials],["Subcontractor",active.sub],...(extra[job]?[["Additional trim work",27500]]:[])].map(([name,amount])=><li key={name}><span>{name}</span><strong>{money(Number(amount))}</strong></li>)}</ul><button type="button" className={styles.demoButton} onClick={()=>{setExtra(prev=>({...prev,[job]:!prev[job]}));setStatus(extra[job]?"Sample scope removed.":"Sample scope added.");}}>{extra[job]?"Remove extra scope":"Add sample scope item"}</button></section>
        <section className={styles.resultPanel}><p className={styles.demoLabel}>CLIENT ESTIMATE PREVIEW</p><h4>Proposed estimate</h4><div className={styles.total} aria-live="polite">{money(estimate)}</div><p className={styles.smallMuted}>Illustrative figures only. Not a quote from Cozy Digital or a real contractor.</p><div className={styles.inset}>Scope and selling prices can be organized separately from internal job costs.</div></section>
      </div>}
      {tab === "Walkthrough" && <div className={styles.demoGrid}>
        <form className={styles.resultPanel} onSubmit={e=>{e.preventDefault();setRequest({projectType,zip,timing,slot});setStatus("Sample request captured locally. No booking was made.");}}>
          <p className={styles.demoLabel}>CUSTOMER VIEW</p><h4>Request a walkthrough</h4>
          <label htmlFor="project-type">Project type</label><select id="project-type" value={projectType} onChange={e=>setProjectType(e.target.value)}>{["Kitchen remodel","Basement remodel","Bathroom remodel","Home addition"].map(v=><option key={v}>{v}</option>)}</select>
          <label htmlFor="sample-zip">Sample project ZIP</label><select id="sample-zip" value={zip} onChange={e=>setZip(e.target.value)}>{["60540","60504","60432"].map(v=><option key={v}>{v}</option>)}</select>
          <label htmlFor="sample-timeline">Timeline</label><select id="sample-timeline" value={timing} onChange={e=>setTiming(e.target.value)}>{["Next 1–3 months","This month","Planning ahead"].map(v=><option key={v}>{v}</option>)}</select>
          <label htmlFor="sample-slot">Preferred example time</label><select id="sample-slot" value={slot} onChange={e=>setSlot(e.target.value)}>{["Tuesday, 10 AM","Wednesday, 2 PM","Thursday, 11 AM"].map(v=><option key={v}>{v}</option>)}</select>
          <button type="submit" className={styles.demoButton}>Request example walkthrough</button>
        </form>
        <section className={styles.resultPanel}><p className={styles.demoLabel}>OFFICE VIEW / INQUIRIES</p><h4>Incoming request</h4>{request?<><span className={styles.badge}>Pending office review</span><ul className={styles.rows}><li><span>Project</span><strong>{request.projectType}</strong></li><li><span>ZIP</span><strong>{request.zip}</strong></li><li><span>Timeline</span><strong>{request.timing}</strong></li><li><span>Preferred time</span><strong>{request.slot}</strong></li></ul><p className={styles.smallMuted}>This is a fictional request. No calendar, email or live customer record was changed.</p></>:<p className={styles.inset}>Choose the example project details and send a sample request to see the office view.</p>}</section>
      </div>}
      <p className={styles.status} role="status">{status || "This demo runs in your browser using fictional records. No information is sent or stored."}</p>
    </div>
  </div>;
}
