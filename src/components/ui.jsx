import { useRef, useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useInView } from "framer-motion";
import { G } from "../ThemeContext";

/* ---------- Custom cursor ---------- */
export function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;
    let rx = 0, ry = 0, dx = 0, dy = 0;
    const onMove = (e) => {
      dx = e.clientX; dy = e.clientY;
      if (dot.current) dot.current.style.transform = `translate(${dx}px,${dy}px) translate(-50%,-50%)`;
      const t = e.target;
      const interactive = t.closest("button, a, input, .magnetic, [data-hover]");
      ring.current?.classList.toggle("hovered", !!interactive);
    };
    const loop = () => {
      rx += (dx - rx) * 0.18; ry += (dy - ry) * 0.18;
      if (ring.current) ring.current.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", onMove);
    const r = requestAnimationFrame(loop);
    return () => { window.removeEventListener("mousemove", onMove); cancelAnimationFrame(r); };
  }, []);
  return (
    <>
      <div ref={dot} className="cursor-dot" />
      <div ref={ring} className="cursor-ring" />
    </>
  );
}

/* ---------- Film grain ---------- */
export const Grain = () => <div className="grain" />;

/* ---------- Animated gradient mesh background ---------- */
export function MeshBackground() {
  const blobs = [
    { c: G.blue, top: "5%", left: "10%", size: 380, delay: "0s" },
    { c: G.green, top: "50%", left: "70%", size: 340, delay: "-6s" },
    { c: G.red, top: "70%", left: "20%", size: 300, delay: "-12s" },
    { c: G.yellow, top: "20%", left: "55%", size: 280, delay: "-3s" },
  ];
  return (
    <div className="mesh-bg">
      {blobs.map((b, i) => (
        <div
          key={i}
          className="mesh-blob"
          style={{ background: b.c, top: b.top, left: b.left, width: b.size, height: b.size, animationDelay: b.delay }}
        />
      ))}
    </div>
  );
}

/* ---------- Scroll progress bar ---------- */
export function ScrollProgress() {
  const scaleX = useSpring(0, { stiffness: 120, damping: 30 });
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      scaleX.set(h > 0 ? window.scrollY / h : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [scaleX]);
  return (
    <motion.div
      style={{ scaleX, transformOrigin: "0%" }}
      className="fixed top-0 left-0 right-0 h-[3px] z-[9997]"
    >
      <div className="h-full w-full" style={{ background: `linear-gradient(90deg, ${G.blue}, ${G.green}, ${G.yellow}, ${G.red})` }} />
    </motion.div>
  );
}

/* ---------- Magnetic button ---------- */
export function Magnetic({ children, className = "", style, onClick }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 15 });
  const sy = useSpring(y, { stiffness: 200, damping: 15 });
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.35);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  };
  const reset = () => { x.set(0); y.set(0); };
  return (
    <motion.button
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      onClick={onClick}
      style={{ x: sx, y: sy, ...style }}
      className={`magnetic ${className}`}
    >
      {children}
    </motion.button>
  );
}

/* ---------- Count-up number ---------- */
export function Counter({ to, suffix = "", duration = 1.6 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf, start;
    const step = (t) => {
      if (!start) start = t;
      const p = Math.min((t - start) / (duration * 1000), 1);
      setVal(Math.floor((1 - Math.pow(1 - p, 3)) * to));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);
  return <span ref={ref}>{val}{suffix}</span>;
}

/* ---------- Scramble-on-reveal heading ---------- */
export function Scramble({ text, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [display, setDisplay] = useState(text);
  useEffect(() => {
    if (!inView) return;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0101#@*";
    let frame = 0;
    const id = setInterval(() => {
      setDisplay(
        text.split("").map((ch, i) => {
          if (ch === " ") return " ";
          if (i < frame / 2) return ch;
          return chars[Math.floor(Math.random() * chars.length)];
        }).join("")
      );
      frame++;
      if (frame / 2 > text.length) { clearInterval(id); setDisplay(text); }
    }, 35);
    return () => clearInterval(id);
  }, [inView, text]);
  return <span ref={ref} className={className}>{display}</span>;
}

/* ---------- Infinite marquee ---------- */
export function Marquee({ items }) {
  return (
    <div className="marquee py-4 border-y" style={{ borderColor: "var(--border)" }}>
      {[0, 1].map((k) => (
        <div className="marquee__track" key={k} aria-hidden={k === 1}>
          {items.map((it, i) => (
            <span key={i} className="font-grotesk text-2xl md:text-4xl font-semibold flex items-center gap-6 text-dim">
              {it}
              <span style={{ color: [G.blue, G.red, G.yellow, G.green][i % 4] }}>✦</span>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
