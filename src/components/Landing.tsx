import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { TbNotes } from "react-icons/tb";
import "./styles/Landing.css";

const Landing = () => {
  return (
    <>
      <div className="landing-section" id="landingDiv">
        <div className="landing-container">
          <div className="landing-intro">
            <h2>Hello! I'm</h2>
            <h1>
              SAMAY
              <br />
              <span>SHETTY</span>
            </h1>
          </div>
          <div className="landing-info">
            <h3>A Data</h3>
            <h2 className="landing-role">Engineer</h2>
            <p className="landing-tagline">
              Batch &amp; streaming pipelines · PySpark · Airflow · Kafka
            </p>
            <div className="landing-cta">
              <a
                className="landing-cta-primary"
                href="/resume.pdf"
                target="_blank"
                rel="noreferrer"
                data-cursor="disable"
              >
                <TbNotes /> Resume
              </a>
              <a
                href="https://github.com/sam-ayyy15"
                target="_blank"
                rel="noreferrer"
                data-cursor="disable"
              >
                <FaGithub /> GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/samayshetty"
                target="_blank"
                rel="noreferrer"
                data-cursor="disable"
              >
                <FaLinkedinIn /> LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Landing;
