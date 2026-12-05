import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MdArrowBack, MdArrowForward, MdArrowOutward } from "react-icons/md";
import { Tool, toolById, tools } from "../data/techTools";
import { smoother } from "./Navbar";
import "./styles/TechPanel.css";

/** Where the clicked 3D ball was on screen, so the panel's ball can fly from it. */
export type BallOrigin = { x: number; y: number; r: number };

type Props = {
  index: number;
  origin: BallOrigin | null;
  onNavigate: (index: number) => void;
  /** Called once the page is fully covered (the 3D scene can pause). */
  onCovered: () => void;
  /** Called when closing starts (the 3D scene should resume). */
  onClosing: () => void;
  onClosed: () => void;
};

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const pad = (n: number) => String(n).padStart(2, "0");

/** "*word*" -> highlighted span; every word wrapped so it can fade in one by one. */
const Words = ({ text }: { text: string }) => {
  let hl = false;
  return (
    <>
      {text.split(" ").map((raw, i) => {
        let w = raw;
        const start = w.startsWith("*");
        if (start) {
          hl = true;
          w = w.slice(1);
        }
        const end = /\*[.,]?$/.test(w);
        if (end) w = w.replace(/\*([.,]?)$/, "$1");
        // the space sits between the spans: inside an inline-block it collapses
        const el = (
          <span key={i}>
            <span className={`tp-w${hl ? " is-hl" : ""}`} style={{ "--i": i } as React.CSSProperties}>
              {w}
            </span>{" "}
          </span>
        );
        if (end) hl = false;
        return el;
      })}
    </>
  );
};

const Ball = ({ tool, className = "" }: { tool: Tool; className?: string }) => (
  <span className={`tp-ball ${className}`} style={{ "--t": `url(${tool.image})` } as React.CSSProperties} />
);

/** Counts the first number in the figure up from zero, keeping the rest.
 *  Writes straight to the element: a React state update per frame would
 *  re-render the whole panel ~60 times a second while it animates in. */
function useCountUp(ref: React.RefObject<HTMLElement>, value: string, delayMs: number) {
  useEffect(() => {
    const el = ref.current;
    const m = value.match(/^([\d,.]+)(.*)$/);
    if (!el) return;
    if (!m || reduceMotion()) {
      el.textContent = value;
      return;
    }
    const target = parseFloat(m[1].replace(/,/g, ""));
    const decimals = (m[1].split(".")[1] || "").length;
    const fmt = (n: number) =>
      n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    el.textContent = fmt(0) + m[2];
    let raf = 0;
    const timer = window.setTimeout(() => {
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.max(0, Math.min(1, (t - t0) / 1100));
        el.textContent = fmt(target * (1 - Math.pow(1 - k, 3))) + m[2];
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
  }, [ref, value, delayMs]);
}

const TechPanel = ({ index, origin, onNavigate, onCovered, onClosing, onClosed }: Props) => {
  const tool = tools[index];
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  // Latest callbacks, so effects below never re-run because of a parent render.
  const cb = useRef({ onCovered, onClosing, onClosed });
  cb.current = { onCovered, onClosing, onClosed };
  // First tool opened from the ball pile gets the full entrance; switching
  // tools inside the panel replays the content faster.
  const firstIndex = useRef(index);
  const switched = useRef(false);
  if (index !== firstIndex.current) switched.current = true;
  const entrance = !switched.current;
  const heroRef = useRef<HTMLSpanElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pushed = useRef(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const statRef = useRef<HTMLElement>(null);
  useCountUp(statRef, tool.stat.value, entrance ? 1700 : 800);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [index]);

  const finishClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    cb.current.onClosing();
    window.setTimeout(() => cb.current.onClosed(), reduceMotion() ? 0 : 450);
  }, []);

  // The phone's back button closes the panel instead of leaving the site.
  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      history.back(); // popstate below finishes the close
    } else finishClose();
  }, [finishClose]);

  useEffect(() => {
    if (!history.state?.techPanel) history.pushState({ techPanel: true }, "");
    pushed.current = true;
    const onPop = () => {
      pushed.current = false;
      finishClose();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [finishClose]);

  // Freeze the page behind the panel; give focus to the panel.
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    smoother?.paused(true);
    // focus the dialog itself (a programmatic focus on the button would
    // show its keyboard focus ring after a mouse click)
    rootRef.current?.focus({ preventScroll: true });
    const covered = window.setTimeout(() => cb.current.onCovered(), 0);
    return () => {
      window.clearTimeout(covered);
      smoother?.paused(false);
      prev?.focus?.({ preventScroll: true });
    };
  }, []);

  const go = useCallback(
    (d: number) => onNavigate((index + d + tools.length) % tools.length),
    [index, onNavigate]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab" && rootRef.current) {
        // keep keyboard focus inside the panel
        const f = rootRef.current.querySelectorAll<HTMLElement>("a[href], button");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go]);

  // The panel's ball flies in from where the clicked 3D ball was.
  useLayoutEffect(() => {
    const el = heroRef.current;
    if (!el || reduceMotion()) return;
    if (!origin) {
      // opened from the keyboard list: no ball to fly from, so it pops in
      el.animate([{ transform: "scale(0)" }, { transform: "none" }], {
        duration: 700,
        delay: 300,
        easing: "cubic-bezier(.34,1.56,.64,1)",
        fill: "backwards",
      });
      return;
    }
    const r = el.getBoundingClientRect();
    const dx = origin.x - (r.left + r.width / 2);
    const dy = origin.y - (r.top + r.height / 2);
    const s = Math.max(0.2, (origin.r * 2) / r.width);
    el.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${s})` },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 40}px) scale(${(s + 1) / 2})`, offset: 0.45 },
        { transform: "none" },
      ],
      { duration: 1000, easing: "cubic-bezier(.65,0,.35,1)" }
    );
    // origin only matters for the first open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onLink = (href: string) => (e: React.MouseEvent) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    close();
    window.setTimeout(() => {
      if (smoother) smoother.scrollTo(href, true, "top top");
      else document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    }, 500);
  };

  // "Apache Spark" -> big "Spark" with "Apache" underneath, so it fits one line.
  const title = tool.name.replace(/^Apache /, "");
  const sub = tool.sub ?? (title !== tool.name ? "Apache" : undefined);
  // Rough width of the title in ems (capitals are wider in Syne), used to
  // scale the font so the longest names still fit on one line.
  const titleWidth = [...title].reduce((w, c) => w + (/[A-Z]/.test(c) ? 1.25 : c === " " ? 0.45 : 1.02), 0);
  const ticker = [title, ...tool.why.map((w) => w.title), tool.project];
  const prev = tools[(index - 1 + tools.length) % tools.length];
  const next = tools[(index + 1) % tools.length];

  return createPortal(
    <div
      ref={rootRef}
      className={`tp ${closing ? "is-closing" : ""} ${entrance ? "is-entrance" : "is-switch"}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tp-title"
      tabIndex={-1}
    >
      <div
        className="tp-scroll"
        ref={scrollRef}
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current.x;
          const dy = e.changedTouches[0].clientY - touch.current.y;
          if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) go(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        <div className="tp-page" key={tool.id}>
          <div className="tp-glow" aria-hidden="true" />
          <div className="tp-topbar">
            <button className="tp-pill" onClick={close}>
              <MdArrowBack /> All tools
            </button>
            <div className="tp-count">
              <button onClick={() => go(-1)} aria-label={`Previous tool: ${prev.name}`}>
                <MdArrowBack />
              </button>
              <span>
                <b>{pad(index + 1)}</b> / {pad(tools.length)}
              </span>
              <button onClick={() => go(1)} aria-label={`Next tool: ${next.name}`}>
                <MdArrowForward />
              </button>
            </div>
          </div>

          <div className="tp-layout">
            <div className="tp-hero" aria-hidden="true">
              <div className="tp-halo" />
              <div className="tp-ring" />
              <div className="tp-ring tp-ring-2" />
              <div className="tp-orbit">
                {tool.orbit.map((id, i) => {
                  const t = toolById(id);
                  const ang = [-35, 95, 215][i];
                  return (
                    <div className="tp-sat" key={id} style={{ "--ang": `${ang}deg`, "--i": i } as React.CSSProperties}>
                      <div className="tp-sat-spin">
                        <button
                          className="tp-sat-in"
                          tabIndex={-1}
                          onClick={() => onNavigate(tools.indexOf(t))}
                        >
                          <Ball tool={t} />
                          <b>{t.name.replace("Apache ", "")}</b>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <span className="tp-hero-rock">
                <span ref={heroRef} className="tp-hero-ball">
                  <Ball tool={tool} />
                </span>
              </span>
            </div>

            <div className="tp-copy">
              <div className="tp-crumb tp-reveal" style={{ "--d": ".35s" } as React.CSSProperties}>
                <span className="is-tag">{tool.tag}</span>
                <span>{tool.usedIn}</span>
              </div>
              <h3
                className="tp-title"
                id="tp-title"
                aria-label={tool.name}
                style={{ "--len": titleWidth } as React.CSSProperties}
              >
                {[...title].map((c, i) => (
                  <span className="tp-mask" key={i} aria-hidden="true">
                    <span style={{ "--i": i } as React.CSSProperties}>{c === " " ? "\u00a0" : c}</span>
                  </span>
                ))}
              </h3>
              {sub && <span className="tp-sub">{sub}</span>}

              <div className="tp-grid">
                <section className="tp-blk" style={{ "--d": ".95s" } as React.CSSProperties}>
                  <h4 className="tp-num tp-reveal">
                    01<span>What it is</span>
                  </h4>
                  <p className="tp-what">
                    <Words text={tool.what} />
                  </p>
                </section>

                <section className="tp-blk" style={{ "--d": "1.15s" } as React.CSSProperties}>
                  <h4 className="tp-num tp-reveal">
                    02<span>Why teams use it</span>
                  </h4>
                  <ul className="tp-why tp-reveal">
                    {tool.why.map((w, i) => (
                      <li key={w.title} style={{ "--i": i } as React.CSSProperties}>
                        <i aria-hidden="true">{pad(i + 1)}</i>
                        <span>
                          <b>{w.title}</b> {w.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="tp-blk is-wide" style={{ "--d": "1.35s" } as React.CSSProperties}>
                  <h4 className="tp-num tp-reveal">
                    03<span>Where it sits in my pipeline</span>
                  </h4>
                  <ol className="tp-pipe tp-reveal">
                    {tool.pipeline.nodes.map((n, i) => (
                      <li
                        key={n}
                        className={tool.pipeline.active.includes(i) ? "is-on" : ""}
                        style={{ "--i": i } as React.CSSProperties}
                      >
                        <span>{n}</span>
                        {i < tool.pipeline.nodes.length - 1 && (
                          <i className="tp-link" aria-hidden="true">
                            <i />
                          </i>
                        )}
                      </li>
                    ))}
                  </ol>
                  {tool.pipeline.note && <p className="tp-pipe-note tp-reveal">{tool.pipeline.note}</p>}
                </section>

                <section className="tp-blk is-wide" style={{ "--d": "1.55s" } as React.CSSProperties}>
                  <h4 className="tp-num tp-reveal">
                    04<span>How I used it</span>
                  </h4>
                  <div className="tp-used">
                  <p className="tp-story tp-reveal">
                    <b>{tool.project}.</b> {tool.story}
                  </p>
                  <div className="tp-statrow tp-reveal">
                    <div className="tp-stat">
                      <strong ref={statRef}>{tool.stat.value}</strong>
                      <span>{tool.stat.label}</span>
                    </div>
                    <div className="tp-links">
                      {tool.links.map((l) => {
                        const external = !l.href.startsWith("#");
                        return (
                          <a
                            key={l.label}
                            href={l.href}
                            onClick={onLink(l.href)}
                            {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                          >
                            {l.label} <MdArrowOutward />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                  </div>
                </section>
              </div>
            </div>
          </div>

          <div className="tp-band" aria-hidden="true">
            <div className="tp-band-track">
              {[0, 1, 2, 3].map((k) =>
                ticker.map((w, i) => (
                  <span key={`${k}-${i}`}>
                    <em className={i % 2 ? "is-outline" : ""}>{w}</em>
                    <i>✦</i>
                  </span>
                ))
              )}
            </div>
          </div>

          <nav className="tp-next" aria-label="Other tools">
            <button onClick={() => go(-1)}>
              <Ball tool={prev} />
              <span>
                <small>← Previous</small>
                <b>{prev.name.replace("Apache ", "")}</b>
              </span>
            </button>
            <button className="is-right" onClick={() => go(1)}>
              <span>
                <small>Next →</small>
                <b>{next.name.replace("Apache ", "")}</b>
              </span>
              <Ball tool={next} />
            </button>
          </nav>
          <p className="tp-swipe">or swipe left / right between tools</p>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default TechPanel;
