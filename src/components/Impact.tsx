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

// Each row: the problem, what I built, and one thing that went wrong or
// that I'd change. Every figure comes from the linked repo.
const projects: Breakdown[] = [
  {
    name: "Inventory Sync Engine",
    tagline: "Kafka · Spark Structured Streaming · Postgres · FastAPI",
    did: [
      {
        lead: "The problem.",
        rest: "An online shop's stock count has to stay right even when orders arrive twice, late or malformed.",
      },
      {
        lead: "What I built.",
        rest: "A streaming pipeline that replays a real day of UK retail orders. Before each run I write down what should happen, and a report compares that with what actually happened.",
      },
      {
        lead: "What went wrong.",
        rest: "Killing Spark mid-stream lost events without any error. Replaying from Kafka with idempotent writes fixed it, and a reconciliation check now catches any gap.",
      },
    ],
    outcome: { value: "1,612", label: "events stored once each, with 20 duplicates dropped" },
    repo: "https://github.com/sam-ayyy15/realtime-inventory-sync-engine",
  },
  {
    name: "Flight Data ETL",
    tagline: "Airflow · Python · DuckDB · Docker",
    did: [
      {
        lead: "The problem.",
        rest: "I wanted a scheduled pipeline against a live API, where the data is different every run and sometimes doesn't arrive at all.",
      },
      {
        lead: "What I built.",
        rest: "A four-step Airflow DAG: save the raw response, clean it, compute KPIs, load them into DuckDB. Each step writes its own file, so any step can be rerun on old data.",
      },
      {
        lead: "What I'd change.",
        rest: "Each step reads the newest file from the step before, which could pick up the wrong file if two runs overlapped. Passing the file path between tasks would fix that.",
      },
    ],
    outcome: { value: "15", label: "minutes between runs, all in Docker" },
    repo: "https://github.com/sam-ayyy15/realtime-flight-data-pipeline",
  },
  {
    name: "ERP + CRM Warehouse",
    tagline: "SQL Server · stored procedures · star schema",
    did: [
      {
        lead: "The problem.",
        rest: "Sales data split across two systems that describe the same customers and products in different ways.",
      },
      {
        lead: "What I built.",
        rest: "Bronze, Silver and Gold layers in SQL Server, loaded by stored procedures and ending in a star schema, with a data catalog for anyone querying it.",
      },
      {
        lead: "What I'd change.",
        rest: "It only keeps the latest load. Adding slowly changing dimensions would let reports see how a customer's details changed over time.",
      },
    ],
    outcome: { value: "6", label: "source tables joined into one star schema" },
    repo: "https://github.com/sam-ayyy15/Data_Warehouse_Prototype",
  },
];

const extras = [
  "Data Engineer Intern · Glowlogics · Jan – May 2026",
  "2 IEEE papers",
  "CGPA 9.23",
  "Top 5 · HackToFuture 3.0",
];

const marqueeA = ["Databricks", "PySpark", "Apache Airflow", "Kafka", "Redpanda", "Spark Streaming", "Delta Lake", "Docker"];
const marqueeB = ["PostgreSQL", "SQL Server", "DuckDB", "Redis", "Power BI", "DAX", "Pandas", "FastAPI"];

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

    // The fixed social icons and resume link are dark. Each one turns light
    // on its own while this dark section is behind its centre, so nothing
    // is half-switched. The menu sits on its own fade, so the fade and the
    // menu switch together (body.noir-top) when the section reaches the
    // menu's centre. Positions are measured on resize (they're fixed);
    // each frame reads only the section's rect, and only while it is near
    // the screen.
    const body = document.body;
    type Target = { el: Element; y: number; on: boolean };
    let targets: Target[] = [];
    let headerY = 50;
    let fadeOn = false;
    const measure = () => {
      const els = document.querySelectorAll(
        ".social-icons span, .resume-button"
      );
      targets = [...els]
        .map((el) => ({ el, r: el.getBoundingClientRect(), on: el.classList.contains("on-noir") }))
        .filter((t) => t.r.width > 0 && t.r.height > 0)
        .map(({ el, r, on }) => ({ el, y: r.top + r.height / 2, on }));
      const h = document.querySelector(".header")?.getBoundingClientRect();
      if (h) headerY = h.top + h.height / 2;
    };
    measure();
    window.addEventListener("resize", measure);
    let raf = 0;
    const check = () => {
      raf = requestAnimationFrame(check);
      if (!root.classList.contains("is-inview") && !fadeOn && !targets.some((t) => t.on)) return;
      const r = root.getBoundingClientRect();
      for (const t of targets) {
        const inside = r.top < t.y && r.bottom > t.y;
        if (inside !== t.on) t.el.classList.toggle("on-noir", (t.on = inside));
      }
      const fade = r.top < headerY && r.bottom > headerY;
      if (fade !== fadeOn) body.classList.toggle("noir-top", (fadeOn = fade));
    };
    raf = requestAnimationFrame(check);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
      body.classList.remove("noir-top");
      targets.forEach((t) => t.el.classList.remove("on-noir"));
    };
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
