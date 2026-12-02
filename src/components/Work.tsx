import { useState, useCallback, useRef } from "react";
import "./styles/Work.css";
import WorkImage from "./WorkImage";
import PipelineDiagram, { Diagram } from "./PipelineDiagram";
import { MdArrowBack, MdArrowForward, MdArrowOutward, MdPlayCircleOutline } from "react-icons/md";
import { FaGithub } from "react-icons/fa6";

type Project = {
  title: string;
  category: string;
  year: string;
  summary: string;
  tools: string;
  metrics: string[];
  /** Three design choices an interviewer is likely to ask about. */
  decisions: string[];
  repo: string;
  /** Optional walkthrough video (e.g. a Loom link). */
  video?: string;
  image?: string;
  diagram?: Diagram;
};

// Numbers here are only ones the linked repo can reproduce (test runs,
// seeded replays, the QA log). No throughput or latency claims that were
// never load-tested.
const projects: Project[] = [
  {
    title: "Inventory Synchronization Engine",
    category: "Real-time Streaming",
    year: "2026",
    summary:
      "Streams warehouse and order events from Redpanda through a validator (Avro schema, Great Expectations rules, Redis idempotency keys) into Spark Structured Streaming, then tiers state across Postgres, DuckDB and Parquet. Hardened with a 10-scenario failure-injection pass against the running system.",
    tools: "Redpanda, PySpark, Redis, PostgreSQL, DuckDB, MinIO, Airflow, dbt, Docker",
    metrics: ["55 tests in CI", "10 failure scenarios", "567/567 events, 0 dup"],
    decisions: [
      "Dedup with Redis keys before Spark, plus upserts at every sink, so replays and task retries never double-count",
      "2-minute watermark on the anomaly window: tolerates late events without unbounded state",
      "Invalid events go to a dead-letter topic instead of crashing the stream",
    ],
    repo: "https://github.com/sam-ayyy15/realtime-inventory-sync-engine",
    diagram: {
      caption:
        "Redpanda to a validator (Avro, Great Expectations, Redis) to PySpark Structured Streaming, with a dead-letter topic, writing to hot Postgres, warm DuckDB and cold Parquet",
      nodes: [
        { id: "src", x: 20, y: 150, label: "Redpanda", sub: "Kafka API" },
        { id: "val", x: 215, y: 150, label: "Validator", sub: "Avro · GE · Redis" },
        { id: "spark", x: 410, y: 90, label: "PySpark", sub: "Structured Streaming", accent: true },
        { id: "dlq", x: 410, y: 270, label: "Dead-letter", sub: "invalid events" },
        { id: "pg", x: 600, y: 30, label: "PostgreSQL", sub: "hot · 7 days" },
        { id: "duck", x: 600, y: 150, label: "DuckDB", sub: "warm · 30 days" },
        { id: "cold", x: 600, y: 270, label: "Parquet", sub: "cold · MinIO" },
      ],
      edges: [["src", "val"], ["val", "spark"], ["val", "dlq"], ["spark", "pg"], ["spark", "duck"], ["spark", "cold"]],
    },
  },
  {
    title: "Real-Time Flight Data ETL",
    category: "Batch ETL",
    year: "2026",
    summary:
      "Pulls live ADS-B aircraft positions from the OpenSky API every 15 minutes through a Bronze → Silver → Gold medallion flow and lands country-level KPIs in DuckDB. Each layer writes its own timestamped file, so any stage can be re-run from history.",
    tools: "Apache Airflow, Docker, Python, pandas, DuckDB",
    metrics: ["15-min schedule", "4-task Airflow DAG", "Replayable layers"],
    decisions: [
      "Bronze stores the raw API response untouched, so bugs downstream can be replayed without re-fetching",
      "Rows missing a callsign or country are dropped, not default-filled, to keep KPI counts honest",
      "An empty or failed API response logs a warning instead of failing the DAG",
    ],
    repo: "https://github.com/sam-ayyy15/realtime-flight-data-pipeline",
    diagram: {
      caption: "OpenSky API to Airflow to Bronze, Silver and Gold layers to DuckDB",
      nodes: [
        { id: "api", x: 20, y: 70, label: "OpenSky API", sub: "ADS-B feed" },
        { id: "af", x: 20, y: 270, label: "Airflow", sub: "every 15 min" },
        { id: "b", x: 215, y: 170, label: "Bronze", sub: "raw JSON" },
        { id: "s", x: 410, y: 170, label: "Silver", sub: "validated", accent: true },
        { id: "g", x: 600, y: 90, label: "Gold", sub: "country KPIs" },
        { id: "db", x: 600, y: 250, label: "DuckDB", sub: "SQL analytics" },
      ],
      edges: [["api", "b"], ["af", "b"], ["b", "s"], ["s", "g"], ["s", "db"]],
    },
  },
  {
    title: "ERP + CRM Data Warehouse",
    category: "Data Warehousing",
    year: "2026",
    summary:
      "SQL Server warehouse that merges six CSV extracts from two source systems (ERP and CRM) through Bronze, Silver and Gold layers into a star schema for sales reporting, with a data catalog and naming conventions documented alongside.",
    tools: "SQL Server, T-SQL, stored procedures, dimensional modeling, draw.io",
    metrics: ["2 source systems", "6 source tables", "Star schema"],
    decisions: [
      "Silver keeps only the latest record per customer and normalises codes (gender, marital status, country)",
      "Invalid sales and price values are recomputed from quantity × price instead of being dropped",
      "Gold is a set of views with surrogate keys, so the star schema always reflects the latest Silver load",
    ],
    repo: "https://github.com/sam-ayyy15/Data_Warehouse_Prototype",
    diagram: {
      caption: "ERP and CRM CSV extracts to Bronze, Silver and Gold star schema in SQL Server",
      nodes: [
        { id: "erp", x: 20, y: 90, label: "ERP", sub: "3 CSV extracts" },
        { id: "crm", x: 20, y: 250, label: "CRM", sub: "3 CSV extracts" },
        { id: "b", x: 215, y: 170, label: "Bronze", sub: "raw tables" },
        { id: "s", x: 410, y: 170, label: "Silver", sub: "cleansed", accent: true },
        { id: "g", x: 600, y: 170, label: "Gold", sub: "fact + dimensions" },
      ],
      edges: [["erp", "b"], ["crm", "b"], ["b", "s"], ["s", "g"]],
    },
  },
  {
    title: "Sales Analytics Dashboard",
    category: "Supporting · Analytics & BI",
    year: "2024",
    summary:
      "Power BI dashboard over a PostgreSQL backend for a quick-commerce sales dataset: revenue, product, customer and transaction views, with the SQL analysis behind each page in the repo.",
    tools: "Power BI, PostgreSQL, SQL, DAX",
    metrics: ["5 report pages", "SQL + .pbix in repo"],
    decisions: [
      "Cleaning and aggregation done in SQL, so the dashboard only visualises",
      "One page per question: sales, products, customers, transactions",
    ],
    repo: "https://github.com/sam-ayyy15/zepto-SQL-data-analysis-project",
    image: "/images/zepto.webp",
  },
];

const Work = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const lock = useRef(false);
  const touchX = useRef<number | null>(null);

  const goToSlide = useCallback((index: number) => {
    if (lock.current) return;
    lock.current = true;
    setCurrentIndex((index + projects.length) % projects.length);
    window.setTimeout(() => (lock.current = false), 600);
  }, []);

  const goToPrev = () => goToSlide(currentIndex - 1);
  const goToNext = () => goToSlide(currentIndex + 1);

  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <div className="work-head" data-reveal>
          <h2>
            My <span>Work</span>
          </h2>
          <div className="work-counter" aria-live="polite">
            <span>0{currentIndex + 1}</span> / 0{projects.length}
          </div>
        </div>

        <div
          className="carousel-wrapper"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") goToPrev();
            if (e.key === "ArrowRight") goToNext();
          }}
        >
          <button
            className="carousel-arrow carousel-arrow-left"
            onClick={goToPrev}
            aria-label="Previous project"
            data-cursor="disable"
          >
            <MdArrowBack />
          </button>
          <button
            className="carousel-arrow carousel-arrow-right"
            onClick={goToNext}
            aria-label="Next project"
            data-cursor="disable"
          >
            <MdArrowForward />
          </button>

          <div
            className="carousel-track-container"
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 50) (dx < 0 ? goToNext : goToPrev)();
              touchX.current = null;
            }}
          >
            <div
              className="carousel-track"
              style={{ transform: `translate3d(-${currentIndex * 100}%,0,0)` }}
            >
              {projects.map((project, index) => (
                <div
                  className={`carousel-slide ${index === currentIndex ? "is-active" : ""}`}
                  key={project.title}
                  aria-hidden={index !== currentIndex}
                >
                  <div className="carousel-content">
                    <div className="carousel-info">
                      <div className="carousel-number">
                        <h3>0{index + 1}</h3>
                      </div>
                      <div className="carousel-details">
                        <p className="carousel-category">
                          {project.category} <span>· {project.year}</span>
                        </p>
                        <h4>{project.title}</h4>
                        <p className="carousel-summary">{project.summary}</p>
                        <div className="carousel-metrics">
                          {project.metrics.map((m) => (
                            <span key={m}>{m}</span>
                          ))}
                        </div>
                        <div className="carousel-decisions">
                          <span className="tools-label">Key decisions</span>
                          <ul>
                            {project.decisions.map((d) => (
                              <li key={d}>{d}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="carousel-tools">
                          <span className="tools-label">Stack</span>
                          <p>{project.tools}</p>
                        </div>
                        <div className="carousel-links">
                          <a
                            href={project.repo}
                            target="_blank"
                            rel="noreferrer"
                            data-cursor="disable"
                            tabIndex={index === currentIndex ? 0 : -1}
                          >
                            <FaGithub /> View code <MdArrowOutward />
                          </a>
                          {project.video && (
                            <a
                              href={project.video}
                              target="_blank"
                              rel="noreferrer"
                              data-cursor="disable"
                              tabIndex={index === currentIndex ? 0 : -1}
                            >
                              <MdPlayCircleOutline /> Walkthrough
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="carousel-image-wrapper">
                      {project.diagram ? (
                        <PipelineDiagram diagram={project.diagram} />
                      ) : (
                        <WorkImage image={project.image!} alt={project.title} />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="carousel-dots">
            {projects.map((p, index) => (
              <button
                key={p.title}
                className={`carousel-dot ${index === currentIndex ? "carousel-dot-active" : ""}`}
                onClick={() => goToSlide(index)}
                aria-label={`Go to project ${index + 1}: ${p.title}`}
                data-cursor="disable"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Work;
