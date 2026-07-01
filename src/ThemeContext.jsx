import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext(null);

export const G = {
  blue: "#4285f4",
  red: "#ea4335",
  yellow: "#fbbc04",
  green: "#34a853",
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  // Colors the 3D scenes use, swapped per theme
  const scene =
    theme === "dark"
      ? {
          star: "#9bbcff",
          core: G.blue,
          emissive: G.green,
          bg: "#05060a",
          accents: [G.blue, G.green, G.yellow, G.red],
        }
      : {
          star: "#5b7bd0",
          core: G.blue,
          emissive: G.yellow,
          bg: "#f5f6fb",
          accents: [G.blue, G.green, G.red, G.yellow],
        };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggle, scene }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
