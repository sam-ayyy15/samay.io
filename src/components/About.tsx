import "./styles/About.css";

// Only figures the linked repos (or transcripts) back up.
const stats = [
  { value: "3", label: "pipeline projects on GitHub" },
  { value: "65", label: "tests in the streaming project" },
  { value: "2", label: "IEEE papers" },
  { value: "9.23", label: "CGPA, B.E. Computer Science" },
];

const stack = ["Python", "SQL", "PySpark", "Airflow", "Kafka", "Databricks"];

const About = () => {
  return (
    <div className="about-section" id="about">
      <div className="about-me">
        <h3 className="title">About Me</h3>

        <p className="para about-lead">
          Hi, I'm Samay. I build <span>data pipelines</span>.
        </p>

        <p className="about-body">
          I finished my B.E. in Computer Science in 2026 and spent five months
          as a data engineering intern at Glowlogics, working on Databricks
          pipelines for two companies that had just merged. On my own I've built
          a streaming pipeline with Kafka and Spark, a scheduled ETL job on
          Airflow and a SQL Server warehouse, each with a README that shows how
          to run it. I'm looking for my first full-time data engineering role.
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
