import "./styles/About.css";

// Scannable highlights: recruiters skim, so the numbers get their own callouts
// instead of being buried in a paragraph.
// Only figures the linked repos (or transcripts) back up.
const stats = [
  { value: "3", label: "end-to-end pipelines on GitHub" },
  { value: "65", label: "automated tests in CI" },
  { value: "2", label: "IEEE publications" },
  { value: "9.23", label: "CGPA, B.E. CSE" },
];

const stack = ["Databricks", "PySpark", "Airflow", "Kafka / Redpanda", "AWS"];

const About = () => {
  return (
    <div className="about-section" id="about">
      <div className="about-me">
        <h3 className="title">About Me</h3>

        <p className="para about-lead">
          I build data pipelines people can <span>trust</span>.
        </p>

        <p className="about-body">
          Computer Science engineer (B.E. 2022 – 2026) and Data Engineer intern. I build
          batch and streaming pipelines, from 15-minute Airflow ETL to Kafka +
          Spark streaming, and I care most about the unglamorous parts:
          idempotency, data quality checks, and what happens when something
          fails halfway through.
        </p>

        <ul className="about-stats">
          {stats.map((s) => (
            <li key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </li>
          ))}
        </ul>

        <div className="about-stack" aria-label="Core stack">
          {stack.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;
