import { useState } from "react";
import "../styles/frame.css";
import { api } from "../api";
import { currentTheme, saveTheme } from "../theme";

// Header and footer around every page: landing, /demo and the signed-in calendar.
export default function AppFrame({ user, onLogout, children }) {
  const [theme, setTheme] = useState(currentTheme);
  const other = theme === "dark" ? "light" : "dark";

  const switchTheme = () => {
    saveTheme(other);
    setTheme(other);
  };

  return (
    <div className="frame">
      <header className="frame-bar">
        <a className="frame-name" href="/">Rothko Cal</a>
        <button type="button" className="btn btn-quiet" onClick={switchTheme} aria-label={`Switch to ${other} mode`}>
          {other}
        </button>
        {user ? (
          <>
            <span className="frame-user">{user.email}</span>
            <button type="button" className="btn" onClick={onLogout}>Sign out</button>
          </>
        ) : (
          <a className="btn" href={api.loginUrl}>Sign in</a>
        )}
      </header>
      {children}
      <footer className="frame-footer">
        <span>Built by TheBooleanJulian</span>
        <a href="https://github.com/TheBooleanJulian/rothko-cal">Source on GitHub</a>
      </footer>
    </div>
  );
}
