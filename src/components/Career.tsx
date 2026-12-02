import "./styles/Career.css";

// Most relevant first. Ranges, not start years, so "B.E. 2022" doesn't read
// oddly next to "graduating 2026".
const timeline = [
  {
    role: "Data Engineer Intern",
    place: "Glowlogics Solutions Pvt Ltd, Bengaluru",
    year: "Jan – May 2026",
    text: "5-month internship. Built Medallion (Bronze/Silver/Gold) pipelines on Databricks with PySpark and Delta tables, consolidating ERP and CRM sources from two merged companies. Automated Silver-layer cleansing and upserts, and modeled a star schema for sales reporting.",
  },
  {
    role: "B.E. Computer Science & Engineering",
    place: "Alva's Institute of Engineering & Technology, Mangalore",
    year: "2022 – 2026",
    text: "CGPA 9.23 / 10. Two research papers published on IEEE Xplore (ICoICI-2025, CICN-2024) and a Top-5 finish at the HackToFuture 3.0 national hackathon.",
  },
  {
    role: "Google Data Analytics Professional Certificate",
    place: "Google · Coursera",
    year: "2024",
    text: "8-course program covering data cleaning, SQL, R, Tableau and visualization, with hands-on dashboards and case studies.",
  },
  {
    role: "Higher Secondary (HSC), Science",
    place: "Vidyalankar Group of Educational Institutes, Mumbai",
    year: "2018 – 2020",
    text: "Completed HSC in the Science stream with 82.17%.",
  },
];

const Career = () => {
  return (
    <div className="career-section section-container" id="experience">
      <div className="career-container">
        <h2>
          My career <span>&</span>
          <br /> experience
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          {timeline.map((item) => (
            <div className="career-info-box" key={item.role}>
              <div className="career-info-in">
                <div className="career-role">
                  <h4>{item.role}</h4>
                  <h5>{item.place}</h5>
                </div>
                <h3>{item.year}</h3>
              </div>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Career;
