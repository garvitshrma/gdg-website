import { useState, useEffect } from "react";
import { ThemeProvider } from "./ThemeContext";
import { Cursor, Grain, MeshBackground, ScrollProgress } from "./components/ui";
import {
  Navbar, Hero, Strip, About, Stats, Showcase,
  Events, Team, GameSection, CommandPalette, Footer,
} from "./components/sections";

export default function App() {
  const [palette, setPalette] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
      if (e.key === "Escape") setPalette(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <ThemeProvider>
      <Cursor />
      <Grain />
      <MeshBackground />
      <ScrollProgress />

      <div className="min-h-screen antialiased font-display selection:bg-blue-500/40">
        <Navbar openPalette={() => setPalette(true)} />
        <Hero />
        <Strip />
        <About />
        <Stats />
        <Showcase />
        <Events />
        <Team />
        <GameSection />
        <Footer />
        <CommandPalette open={palette} setOpen={setPalette} />
      </div>
    </ThemeProvider>
  );
}
