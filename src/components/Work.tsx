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
// the run report). No throughput or latency claims.
const projects: Project[] = [
  {
    title: "Inventory Synchronization Engine",
    category: "Real-time streaming",
    year: "2026",
    summary:
      "Stock counts go wrong when the same order arrives twice or a warehouse update shows up late. I replayed one real trading day from a UK online shop (1,618 order lines) through Kafka and Spark Structured Streaming, with a validator in front that rejects bad events and drops duplicates. A small FastAPI service serves the stock levels and returns a 503 when the data is more than two minutes old.",
    tools: "Redpanda (Kafka), Spark Structured Streaming, Redis, PostgreSQL, FastAPI, Docker, GitHub Actions",
    metrics: ["65 tests in CI", "1,612 events, none counted twice", "12 bad events caught"],
    decisions: [
      "Spark's foreachBatch can process the same batch twice, so the validator checks a Redis key for every event and Postgres writes are upserts",
      "Kafka topics are keyed by warehouse, which keeps each warehouse's events in order",
      "One event dated six hours ahead stalled every window during testing, so the validator now rejects future timestamps",
    ],
    repo: "https://github.com/sam-ayyy15/realtime-inventory-sync-engine",
    diagram: {
      caption:
        "Real orders to Redpanda to a validator (Avro, rules, Redis dedup); valid events to Spark Structured Streaming and PostgreSQL, served by FastAPI; invalid events to a dead-letter queue",
      nodes: [
        { id: "src", x: 20, y: 150, label: "Redpanda", sub: "real UCI retail day" },
        { id: "val", x: 215, y: 150, label: "Validator", sub: "Avro · rules · Redis" },
        { id: "spark", x: 410, y: 60, label: "Spark", sub: "stock · windows · join", accent: true },
        { id: "dlq", x: 410, y: 250, label: "Dead-letter", sub: "with the reason" },
        { id: "pg", x: 600, y: 60, label: "PostgreSQL", sub: "idempotent upserts" },
        { id: "api", x: 600, y: 200, label: "FastAPI", sub: "503 if stale" },
      ],
      edges: [["src", "val"], ["val", "spark"], ["val", "dlq"], ["spark", "pg"], ["pg", "api"]],
    },
  },
  {
    title: "Real-Time Flight Data ETL",
    category: "Batch ETL",
    year: "2026",
    summary:
      "An Airflow job that pulls every aircraft currently broadcasting its position from the OpenSky API, every 15 minutes. Each run keeps the raw response, writes a cleaned CSV, then adds one row of KPIs (aircraft in the air, average speed, countries) to DuckDB, so the table builds up into a time series of air traffic.",
    tools: "Apache Airflow, Docker, Python, pandas, DuckDB",
    metrics: ["Runs every 15 min", "4-task Airflow DAG", "Runs fully in Docker"],
    decisions: [
      "The raw API response is saved untouched, so if the cleaning step has a bug I can rerun it on old files instead of calling the API again",
      "Rows without a callsign or country are dropped. Filling them with placeholders would have inflated the per-country counts",
      "If the API returns nothing, the task logs a warning and the next run carries on, so one bad response doesn't fail the DAG",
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
    category: "Data warehousing",
    year: "2026",
    summary:
      "A SQL Server warehouse built from six CSV exports, three from a CRM and three from an ERP system. Stored procedures load them as they are into Bronze, clean them in Silver and expose a star schema in Gold for sales reporting. The data catalog and naming conventions are documented in the repo.",
    tools: "SQL Server, SQL, stored procedures, star schema, draw.io",
    metrics: ["2 source systems", "6 source tables", "Star schema"],
    decisions: [
      "Customers appear more than once in the CRM export, so Silver keeps the latest record for each one and maps codes like gender and country to readable values",
      "When a sales amount is missing or doesn't match quantity × price, Silver recalculates it so the order still counts",
      "Gold is a set of views over Silver, so reports always see the latest load without a separate refresh step",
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
      "A Power BI report on a quick-commerce sales dataset stored in PostgreSQL. I did the cleaning and aggregation in SQL first, then built five pages: an overview plus sales, products, customers and transactions. The SQL and the .pbix file are both in the repo.",
    tools: "Power BI, PostgreSQL, SQL, DAX",
    metrics: ["5 report pages", "SQL + .pbix in repo"],
    decisions: [
      "Cleaning and aggregation happen in SQL, so the report only has to display results",
      "Each page answers one question, such as which products sell best or how often customers order",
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
