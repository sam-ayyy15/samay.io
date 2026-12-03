import { useEffect, useRef } from "react";
import { MdArrowOutward } from "react-icons/md";
import "./styles/Impact.css";

type Breakdown = {
  name: string;
  tagline: string;
  did: { lead: string; rest: string }[];
  outcome: { value: string; label: string };
  repo: string;
};

// What I actually did on each project, in plain words. Every figure comes
// from the linked repo (run report, tests, DAG schedule, source tables).
const projects: Breakdown[] = [
  {
    name: "Inventory Sync Engine",
    tagline: "Real-time streaming · Redpanda → Spark → Postgres → FastAPI",
    did: [
      {
        lead: "Replayed a real trading day:",
        rest: "1,618 order lines from a UK online retailer, plus 30 injected faults, through Redpanda, a validator and Spark Structured Streaming.",
      },
      {
        lead: "Proved every result:",
        rest: "1,612 events stored exactly once, 20 duplicates dropped, 12 bad events dead-lettered, all 11 unfulfilled orders flagged.",
      },
      {
        lead: "Broke it on purpose:",
        rest: "kill -9 on Spark, Postgres restarts, poison messages, future timestamps. Each exposed a real bug, now fixed.",
      },
    ],
    outcome: { value: "10/10", label: "correctness checks pass on every run" },
    repo: "https://github.com/sam-ayyy15/realtime-inventory-sync-engine",
  },
  {
    name: "Flight Data ETL",
    tagline: "Batch ETL · OpenSky API → Airflow → DuckDB",
    did: [
      {
        lead: "Scheduled the ingestion:",
        rest: "a 4-task Airflow DAG pulls live ADS-B aircraft data from the OpenSky API.",
      },
      {
        lead: "Layered Bronze → Silver → Gold:",
        rest: "raw JSON is kept untouched, so any stage can be replayed without re-fetching.",
      },
      {
        lead: "Kept the KPIs honest:",
        rest: "incomplete rows are dropped, not default-filled, and a failed API call never fails the DAG.",
      },
    ],
    outcome: { value: "15", label: "minutes between fresh batches, all in Docker" },
    repo: "https://github.com/sam-ayyy15/realtime-flight-data-pipeline",
  },
  {
    name: "ERP + CRM Warehouse",
    tagline: "Data warehousing · two source systems → SQL Server star schema",
    did: [
      {
        lead: "Integrated two systems:",
        rest: "ERP and CRM CSV extracts loaded into Bronze tables with stored procedures.",
      },
      {
        lead: "Cleansed in Silver:",
        rest: "latest record per customer, normalised codes, and invalid sales recomputed from quantity × price.",
      },
      {
        lead: "Modeled for reporting:",
        rest: "a Gold star schema of fact and dimension views, with a documented data catalog.",
      },
    ],
    outcome: { value: "6", label: "source tables merged into one star schema" },
    repo: "https://github.com/sam-ayyy15/Data_Warehouse_Prototype",
  },
];

const extras = [
  "Data Engineer Intern · Glowlogics · Jan – May 2026",
  "2 IEEE papers",
  "CGPA 9.23",
  "Top 5 · HackToFuture 3.0",
];

const marqueeA = ["Databricks", "PySpark", "Apache Airflow", "Kafka", "Redpanda", "dbt", "Delta Lake", "AWS S3", "Docker"];
const marqueeB = ["PostgreSQL", "SQL Server", "DuckDB", "Redis", "Power BI", "DAX", "Pandas", "scikit-learn", "FastAPI"];

const Row = ({ items, reverse }: { items: string[]; reverse?: boolean }) => (
  <div className={`impact-marquee-row ${reverse ? "is-reverse" : ""}`} aria-hidden="true">
    {/* duplicated once so the -50% translate loops seamlessly */}
    {[0, 1].map((k) => (
      <div className="impact-marquee-track" key={k}>
        {items.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    ))}
  </div>
);

const Impact = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    // Pause the CSS marquee while off-screen (no wasted compositing)
    const io = new IntersectionObserver(
      ([e]) => root.classList.toggle("is-inview", e.isIntersecting),
      { rootMargin: "100px 0px" }
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  return (
    <section className="impact-section" id="impact" ref={ref}>
      <div className="impact-marquee">
        <Row items={marqueeA} />
        <Row items={marqueeB} reverse />
      </div>
      <div className="impact-container section-container">
        <div className="impact-head" data-reveal>
          <span className="impact-eyebrow">Project breakdown</span>
          <h2>
            What I built, <span>and how.</span>
          </h2>
        </div>

        <div className="impact-list">
          {projects.map((p, i) => (
            <article className="impact-row" key={p.name} data-reveal>
              <div className="impact-row-title">
                <span className="impact-index">0{i + 1}</span>
                <h3>{p.name}</h3>
                <p>{p.tagline}</p>
              </div>

              <ul className="impact-did">
                {p.did.map((d) => (
                  <li key={d.lead}>
                    <strong>{d.lead}</strong> {d.rest}
                  </li>
                ))}
              </ul>

              <div className="impact-outcome">
                <span className="impact-outcome-value">{p.outcome.value}</span>
                <span className="impact-outcome-label">{p.outcome.label}</span>
                <a
                  href={p.repo}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="disable"
                  className="impact-repo"
                >
                  View code <MdArrowOutward />
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="impact-extras" data-reveal>
          <span className="impact-extras-label">Also</span>
          {extras.map((e) => (
            <span className="impact-pill" key={e}>
              {e}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Impact;
