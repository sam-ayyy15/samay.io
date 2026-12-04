import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./styles/Career.css";

gsap.registerPlugin(ScrollTrigger);

type Entry = {
  kind: "Education" | "Certification" | "Internship";
  role: string;
  place: string;
  year: string;
  text: string;
  latest?: boolean;
};

// Chronological: oldest at the top, the internship (most recent) last, so the
// growing timeline line "arrives" at the latest role.
const timeline: Entry[] = [
  {
    kind: "Education",
    role: "Higher Secondary (HSC), Science",
    place: "Vidyalankar Group of Educational Institutes, Mumbai",
    year: "2020 – 2022",
    text: "Completed HSC in the Science stream with 82.17%.",
  },
  {
    kind: "Education",
    role: "B.E. Computer Science & Engineering",
    place: "Alva's Institute of Engineering & Technology, Mangalore",
    year: "2022 – 2026",
    text: "CGPA 9.23 / 10. Two research papers published on IEEE Xplore (ICoICI-2025, CICN-2024) and a Top-5 finish at the HackToFuture 3.0 national hackathon.",
  },
  {
    kind: "Certification",
    role: "Google Data Analytics Professional Certificate",
    place: "Google · Coursera",
    year: "2024",
    text: "8-course program covering data cleaning, SQL, spreadsheets, Tableau and visualization, with hands-on dashboards and case studies.",
  },
  {
    kind: "Internship",
    role: "Data Engineer Intern",
    place: "Glowlogics Solutions Pvt Ltd, Bengaluru",
    year: "Jan – May 2026",
    text: "5-month internship. Built Medallion (Bronze/Silver/Gold) pipelines on Databricks with PySpark and Delta tables, consolidating ERP and CRM sources from two merged companies. Automated Silver-layer cleansing and upserts, and modeled a star schema for sales reporting.",
    latest: true,
  },
];

const Career = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const boxes = gsap.utils.toArray<HTMLElement>(".career-info-box", root);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      boxes.forEach((b) => b.classList.add("is-lit"));
      return;
    }

    // Each entry plays its own entrance when it scrolls into view: the marker
    // on the line pops and lights up, the role slides in, the text rises.
    // Reverses when scrolled back above, so the timeline "re-draws".
    const ctx = gsap.context(() => {
      boxes.forEach((box) => {
        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: "power3.out" },
        });
        tl.fromTo(
          box.querySelector(".career-marker"),
          { scale: 0 },
          { scale: 1, duration: 0.5, ease: "back.out(2.5)" }
        )
          .fromTo(
            box.querySelector(".career-info-in"),
            { opacity: 0, x: -50 },
            { opacity: 1, x: 0, duration: 0.8 },
            0.05
          )
          .fromTo(
            box.querySelector("p"),
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 0.8 },
            0.15
          );

        ScrollTrigger.create({
          trigger: box,
          start: "top 80%",
          onEnter: () => {
            box.classList.add("is-lit");
            tl.play();
          },
          onLeaveBack: () => {
            box.classList.remove("is-lit");
            tl.reverse();
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div className="career-section section-container" id="experience" ref={ref}>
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
            <div
              className={`career-info-box ${item.latest ? "is-latest" : ""}`}
              key={item.role}
            >
              <span className="career-marker" aria-hidden="true" />
              <div className="career-info-in">
                <div className="career-role">
                  <span className="career-kind">
                    {item.kind}
                    {item.latest && <em>Latest</em>}
                  </span>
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
