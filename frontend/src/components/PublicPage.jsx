import { useState } from "react";
import "../styles/public.css";
import { api } from "../api";

function initialTheme() {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // storage blocked: fall through to the OS setting
  }
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

// Frame shared by the pages a guest can see: the landing page and /demo.
export default function PublicPage({ children }) {
  const [theme, setTheme] = useState(initialTheme);
  const other = theme === "dark" ? "light" : "dark";

  const switchTheme = () => {
    setTheme(other);
    try {
      localStorage.setItem("theme", other);
    } catch {
      // storage blocked: the choice lasts until reload
    }
  };

  return (
    <div className="public" data-theme={theme}>
      <header className="public-bar">
        <a className="public-name" href="/">Rothko Cal</a>
        <button type="button" className="btn btn-quiet" onClick={switchTheme} aria-label={`Switch to ${other} mode`}>
          {other}
        </button>
        <a className="btn" href={api.loginUrl}>Sign in</a>
      </header>
      {children}
      <footer className="public-footer">
        <span>Built by TheBooleanJulian</span>
        <a href="https://github.com/TheBooleanJulian/rothko-cal">Source on GitHub</a>
      </footer>
    </div>
  );
}
