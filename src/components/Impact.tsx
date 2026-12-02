import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./styles/Impact.css";

gsap.registerPlugin(ScrollTrigger);

type Stat = {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix: string;
  label: string;
  note: string;
};

// Every number here can be reproduced from a public repo or checked on a
// transcript / IEEE Xplore. No load-test or production figures that weren't
// actually measured.
const stats: Stat[] = [
  { value: 55, suffix: "", label: "Automated tests", note: "Run in CI on every push · inventory sync engine" },
  { value: 10, suffix: "", label: "Failure scenarios injected", note: "Hard kills, restarts, replays & clock skew on the live pipeline" },
  { value: 0, suffix: "", label: "Lost or duplicated events", note: "567 / 567 events landed once in a seeded replay" },
  { value: 15, suffix: " min", label: "Batch cadence", note: "Airflow ETL over live ADS-B flight data" },
  { value: 2, suffix: "", label: "IEEE papers", note: "ICoICI-2025 · CICN-2024" },
  { value: 9.23, decimals: 2, suffix: "", label: "CGPA", note: "B.E. Computer Science · 2022 – 2026" },
];

const marqueeA = ["Databricks", "PySpark", "Apache Airflow", "Kafka", "Redpanda", "dbt", "Delta Lake", "AWS S3", "Docker"];
const marqueeB = ["PostgreSQL", "SQL Server", "DuckDB", "Redis", "Power BI", "DAX", "Pandas", "scikit-learn", "Great Expectations"];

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

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const nums = gsap.utils.toArray<HTMLElement>(".impact-num", root);
      nums.forEach((el) => {
        const target = Number(el.dataset.value);
        const decimals = Number(el.dataset.decimals || 0);
        const obj = { v: reduce ? target : 0 };
        el.textContent = obj.v.toFixed(decimals);
        if (reduce) return;
        gsap.to(obj, {
          v: target,
          duration: 1.6,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          // textContent only — no layout-affecting properties
          onUpdate: () => {
            el.textContent = obj.v.toFixed(decimals);
          },
        });
      });
    }, root);

    return () => {
      io.disconnect();
      ctx.revert();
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
          <span className="impact-eyebrow">By the numbers</span>
          <h2>
            Tested, not <span>estimated.</span>
          </h2>
        </div>
        <div className="impact-grid">
          {stats.map((s) => (
            <div className="impact-card" key={s.label} data-reveal>
              <div className="impact-value">
                {s.prefix && <span className="impact-affix">{s.prefix}</span>}
                <span
                  className="impact-num"
                  data-value={s.value}
                  data-decimals={s.decimals ?? 0}
                >
                  {s.value}
                </span>
                <span className="impact-affix">{s.suffix}</span>
              </div>
              <h4>{s.label}</h4>
              <p>{s.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Impact;
