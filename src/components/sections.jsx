import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTheme, G } from "../ThemeContext";
import HeroScene from "../three/HeroScene";
import ShowcaseScene from "../three/ShowcaseScene";
import DinoGame from "../three/DinoGame";
import { Magnetic, Counter, Scramble, Marquee } from "./ui";

gsap.registerPlugin(ScrollTrigger);

const NAV = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Events", id: "events" },
  { label: "Team", id: "team" },
  { label: "Play", id: "game" },
];

const Dots = () => (
  <span className="inline-flex gap-1">
    {[G.blue, G.red, G.yellow, G.green].map((c) => (
      <span key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
    ))}
  </span>
);

/* ------------------------------- Navbar -------------------------------- */
export function Navbar({ openPalette }) {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const go = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setOpen(false);
  };
  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 glass"
    >
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <button onClick={() => go("home")} className="flex items-center gap-2 font-display font-bold text-lg" data-hover>
          <Dots /> <span>GDG IIT Bhilai</span>
        </button>
        <div className="hidden md:flex items-center gap-7">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => go(n.id)} className="text-sm text-dim hover:opacity-100 transition relative group" data-hover>
              {n.label}
              <span className="absolute -bottom-1 left-0 w-0 h-px group-hover:w-full transition-all duration-300" style={{ background: "var(--text)" }} />
            </button>
          ))}
          <button onClick={openPalette} className="text-xs px-3 py-1.5 rounded-lg glass" data-hover>⌘K</button>
          <button onClick={toggle} className="w-9 h-9 rounded-lg glass grid place-items-center" aria-label="Toggle theme" data-hover>
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
        <button className="md:hidden text-2xl" onClick={() => setOpen((o) => !o)}>{open ? "✕" : "☰"}</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="md:hidden overflow-hidden glass-strong">
            <div className="px-5 py-4 flex flex-col gap-4">
              {NAV.map((n) => <button key={n.id} onClick={() => go(n.id)} className="text-left text-dim">{n.label}</button>)}
              <button onClick={toggle} className="text-left text-dim">{theme === "dark" ? "Light mode" : "Dark mode"}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

/* -------------------------------- Hero --------------------------------- */
export function Hero() {
  const mouse = useRef({ x: 0, y: 0 });
  const ref = useRef();
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-word", { y: 90, opacity: 0, stagger: 0.07, duration: 0.9, ease: "power4.out", delay: 0.3 });
      gsap.from(".hero-fade", { y: 20, opacity: 0, duration: 0.8, delay: 1.1, stagger: 0.1 });
    }, ref);
    return () => ctx.revert();
  }, []);
  const onMove = (e) => {
    mouse.current = {
      x: (e.clientX / window.innerWidth - 0.5) * 2,
      y: -(e.clientY / window.innerHeight - 0.5) * 2,
    };
  };
  const words = "Build. Connect. Innovate.".split(" ");
  return (
    <section id="home" ref={ref} onMouseMove={onMove} className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0"><HeroScene mouse={mouse} /></div>
      <div className="relative z-10 text-center px-5 pointer-events-none">
        <p className="hero-fade text-xs md:text-sm tracking-[0.3em] uppercase text-dim mb-5">Google Developer Groups · On Campus</p>
        <h1 className="font-display text-4xl sm:text-6xl md:text-8xl font-extrabold leading-[0.95]">
          {words.map((w, i) => <span key={i} className="hero-word inline-block mr-3">{w}</span>)}
        </h1>
        <p className="hero-fade mt-6 text-dim max-w-xl mx-auto">
          The developer community at IIT Bhilai — where ideas turn into products, and curiosity turns into code.
        </p>
        <div className="hero-fade mt-9 flex flex-wrap gap-4 justify-center pointer-events-auto">
          <Magnetic onClick={() => document.getElementById("events")?.scrollIntoView({ behavior: "smooth" })} className="px-7 py-3 rounded-full font-medium text-black shine" style={{ background: G.yellow }}>
            Explore Events
          </Magnetic>
          <Magnetic onClick={() => document.getElementById("game")?.scrollIntoView({ behavior: "smooth" })} className="px-7 py-3 rounded-full font-medium glass-strong">
            Play the Game ↓
          </Magnetic>
        </div>
      </div>
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 text-dim text-xs tracking-widest animate-bounce">SCROLL ↓</div>
    </section>
  );
}

/* ------------------------------- Marquee ------------------------------- */
export const Strip = () => (
  <Marquee items={["WEB", "CLOUD", "AI / ML", "ANDROID", "FLUTTER", "OPEN SOURCE", "DESIGN"]} />
);

/* -------------------------------- About -------------------------------- */
const PILLARS = [
  { t: "Learn", d: "Workshops, study jams, and hands-on sessions across web, cloud, and AI.", c: G.blue, span: "lg:col-span-2" },
  { t: "Build", d: "Hackathons and sprints where you ship real things.", c: G.red, span: "" },
  { t: "Connect", d: "A network of developers, mentors, and Google Developer Experts.", c: G.green, span: "" },
  { t: "Grow", d: "From your first commit to leading a team — together.", c: G.yellow, span: "lg:col-span-2" },
];
export function About() {
  const ref = useRef();
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".pillar", { scrollTrigger: { trigger: ".pillar-grid", start: "top 80%" }, y: 60, opacity: 0, stagger: 0.1, duration: 0.7, ease: "power3.out" });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section id="about" ref={ref} className="relative py-16 md:py-28 px-5 max-w-6xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold"><Scramble text="What we're about" /></h2>
        <p className="text-dim mt-4 max-w-2xl mx-auto">A community built on innovation, collaboration, and developer culture.</p>
      </div>
      <div className="pillar-grid grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {PILLARS.map((p) => (
          <motion.div key={p.t} whileHover={{ y: -8 }} className={`pillar glass shine rounded-3xl p-7 relative overflow-hidden group ${p.span}`} data-hover>
            <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl opacity-30 group-hover:opacity-70 transition" style={{ background: p.c }} />
            <div className="w-10 h-1 rounded-full mb-4" style={{ background: p.c }} />
            <h3 className="font-display text-2xl font-semibold mb-2">{p.t}</h3>
            <p className="text-dim text-sm leading-relaxed">{p.d}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------- Stats -------------------------------- */
const STATS = [
  { n: 1200, s: "+", l: "Community Members", c: G.blue },
  { n: 40, s: "+", l: "Events Hosted", c: G.green },
  { n: 25, s: "+", l: "Workshops", c: G.yellow },
  { n: 8, s: "", l: "Hackathons", c: G.red },
];
export function Stats() {
  return (
    <section className="relative py-12 md:py-16 px-5 max-w-6xl mx-auto">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {STATS.map((st) => (
          <div key={st.l} className="glass rounded-2xl p-6 text-center">
            <div className="font-display text-4xl md:text-5xl font-extrabold" style={{ color: st.c }}>
              <Counter to={st.n} suffix={st.s} />
            </div>
            <p className="text-dim text-sm mt-2">{st.l}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------ Showcase ------------------------------- */
export function Showcase() {
  const canvasBox = useRef();
  return (
    <section className="relative py-16 md:py-28 px-5 max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">
      <div ref={canvasBox} className="h-[280px] sm:h-[360px] md:h-[460px]">
        <ShowcaseScene container={canvasBox} />
      </div>
      <div>
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-5"><Scramble text="Engineered to move" /></h2>
        <p className="text-dim mb-4 leading-relaxed">
          Every interaction is crafted — scroll-driven 3D, fluid motion, and a design language that feels alive. This is no template; it&apos;s an experience.
        </p>
        <p className="text-dim leading-relaxed">Scroll up and down — H-Building responds to your position on the page in real time.</p>
      </div>
    </section>
  );
}

/* ------------------------------- Events -------------------------------- */
const EVENTS = [
  { date: "AUG 2025", title: "DevFest Kickoff", desc: "Talks, demos, and a build sprint to start the year.", c: G.blue },
  { date: "SEP 2025", title: "Cloud Study Jam", desc: "Hands-on Google Cloud labs with credits & certificates.", c: G.green },
  { date: "OCT 2025", title: "Hack the Campus", desc: "A 24-hour hackathon solving real campus problems.", c: G.red },
  { date: "NOV 2025", title: "AI/ML Bootcamp", desc: "From notebooks to deployed models.", c: G.yellow },
];
export function Events() {
  const ref = useRef();
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".event-row", { scrollTrigger: { trigger: ".event-list", start: "top 80%" }, x: -40, opacity: 0, stagger: 0.15, duration: 0.7, ease: "power3.out" });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section id="events" ref={ref} className="relative py-16 md:py-28 px-5 max-w-5xl mx-auto">
      <h2 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold text-center mb-16"><Scramble text="Events" /></h2>
      <div className="event-list relative border-l ml-3 md:ml-6" style={{ borderColor: "var(--border)" }}>
        {EVENTS.map((e) => (
          <motion.div key={e.title} whileHover={{ x: 8 }} className="event-row relative pl-8 md:pl-12 pb-12 group" data-hover>
            <span className="absolute -left-[7px] top-1.5 w-3.5 h-3.5 rounded-full" style={{ background: e.c, boxShadow: `0 0 0 4px var(--bg)` }} />
            <span className="text-xs tracking-widest text-dim font-mono">{e.date}</span>
            <h3 className="font-display text-2xl font-semibold mt-1">{e.title}</h3>
            <p className="text-dim mt-1 max-w-xl">{e.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------- Team --------------------------------- */
const TEAM = [
  { name: "Lead Organizer", role: "Community Lead", c: G.blue },
  { name: "Tech Lead", role: "Web & Cloud", c: G.green },
  { name: "Design Lead", role: "UI / UX", c: G.red },
  { name: "Events Lead", role: "Operations", c: G.yellow },
];
function TiltCard({ m }) {
  const ref = useRef();
  const onMove = (e) => {
    const el = ref.current, r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(800px) rotateY(${px * 14}deg) rotateX(${-py * 14}deg) translateY(-6px)`;
  };
  const reset = () => { if (ref.current) ref.current.style.transform = "perspective(800px) rotateY(0) rotateX(0)"; };
  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={reset} className="team-card glass shine rounded-3xl p-6 transition-transform duration-200 will-change-transform" data-hover>
      <div className="w-16 h-16 rounded-2xl mb-4 grid place-items-center font-display text-xl font-bold text-black" style={{ background: m.c }}>{m.name[0]}</div>
      <h3 className="font-display text-lg font-semibold">{m.name}</h3>
      <p className="text-dim text-sm">{m.role}</p>
      <div className="flex gap-3 mt-4 text-dim text-sm">
        <span className="hover:opacity-100 transition">GitHub</span>
        <span className="hover:opacity-100 transition">LinkedIn</span>
      </div>
    </div>
  );
}
export function Team() {
  const ref = useRef();
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".team-card", { scrollTrigger: { trigger: ".team-grid", start: "top 82%" }, y: 50, opacity: 0, stagger: 0.1, duration: 0.7, ease: "power3.out" });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section id="team" ref={ref} className="relative py-16 md:py-28 px-5 max-w-6xl mx-auto">
      <h2 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold text-center mb-16"><Scramble text="The Team" /></h2>
      <div className="team-grid grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {TEAM.map((m) => <TiltCard key={m.name} m={m} />)}
      </div>
    </section>
  );
}

/* ------------------------------ Game ----------------------------------- */
export function GameSection() {
  return (
    <section id="game" className="relative py-16 md:py-28 px-5 max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <h2 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold"><Scramble text="Dino Dash 3D" /></h2>
        <p className="text-dim mt-4">A Chrome-dino tribute, rebuilt in 3D. Jump the cacti. Beat your best.</p>
      </div>
      <div className="glass rounded-3xl p-2 h-[340px] sm:h-[420px] md:h-[480px]">
        <DinoGame />
      </div>
    </section>
  );
}

/* --------------------------- Command Palette --------------------------- */
export function CommandPalette({ open, setOpen }) {
  const { toggle } = useTheme();
  const [q, setQ] = useState("");
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const actions = [
    { label: "Go to Home", run: () => go("home") },
    { label: "Go to About", run: () => go("about") },
    { label: "Go to Events", run: () => go("events") },
    { label: "Go to Team", run: () => go("team") },
    { label: "Play Dino Dash", run: () => go("game") },
    { label: "Toggle dark / light theme", run: toggle },
  ];
  const filtered = actions.filter((a) => a.label.toLowerCase().includes(q.toLowerCase()));
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-32 px-5">
          <motion.div initial={{ y: -20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: -20, scale: 0.97 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl glass-strong overflow-hidden shadow-2xl" style={{ background: "var(--bg-elev)" }}>
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a command…" className="w-full px-5 py-4 bg-transparent outline-none border-b" style={{ borderColor: "var(--border)", color: "var(--text)" }} />
            <div className="max-h-72 overflow-y-auto">
              {filtered.map((a) => (
                <button key={a.label} onClick={() => { a.run(); setOpen(false); }} className="w-full text-left px-5 py-3 text-dim hover:opacity-100 hover:bg-white/5 transition">{a.label}</button>
              ))}
              {filtered.length === 0 && <div className="px-5 py-6 text-dim text-sm">No matches</div>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------- Footer ------------------------------- */
export function Footer() {
  return (
    <footer className="border-t py-12 px-5" style={{ borderColor: "var(--border)" }}>
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2 font-display font-bold"><Dots /> GDG On Campus IIT Bhilai</div>
        <div className="flex gap-6 text-dim text-sm">
          <a href="#" data-hover>GitHub</a><a href="#" data-hover>LinkedIn</a><a href="#" data-hover>Instagram</a><a href="#" data-hover>Contact</a>
        </div>
      </div>
      <p className="text-center text-dim text-xs mt-8 font-mono">Built with React · three.js · GSAP · © {new Date().getFullYear()} GDG IIT Bhilai</p>
    </footer>
  );
}
