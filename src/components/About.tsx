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
          Hi, I'm Samay.{" "}
          <span className="about-lead-line">
            I build <span>data pipelines</span>.
          </span>
        </p>

        <p className="about-body">
          I got into data by wondering how the apps I use every day keep their
          numbers right: how a delivery app knows what's in stock, or how a bank
          balance never drifts. Following that question is what led me to data
          engineering. The part I enjoy most is the debugging, tracing a number
          that looks wrong back through each step until I find where it changed.
          Away from work, I'm usually gaming or reading engineering blogs and
          tech write-ups. I'm now looking for my first full-time data
          engineering role.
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
