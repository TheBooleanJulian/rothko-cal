import { useState } from "react";
import { api } from "../api";
import { demoSource, demoWeek } from "../demoData";
import { startOfWeek, toISODate } from "../dateUtils";
import AppFrame from "./AppFrame";
import Legend from "./Legend";
import Shelf from "./Shelf";
import WeekCanvas from "./WeekCanvas";

export default function Landing({ hiddenCategories, onToggleCategory }) {
  const [weekStart] = useState(() => startOfWeek(new Date()));
  const events = demoWeek(toISODate(weekStart));
  const signInFailed = new URLSearchParams(window.location.search).has("auth_error");

  return (
    <AppFrame>
      <main>
        <div className="hero">
          <div className="hero-text">
            <h1>See your week as a painting</h1>
            <p>
              Rothko Cal turns your Google Calendar into blocks of colour, so you can see where the
              week goes before you read a word of it.
            </p>
            {signInFailed && (
              <p className="notice" role="alert">
                Google sign-in did not finish. Try again, or open the demo without an account.
              </p>
            )}
            <div className="hero-actions">
              <a className="btn btn-primary" href="/demo">Open demo</a>
              <a className="btn btn-large" href={api.loginUrl}>Sign in with Google</a>
            </div>
            <p className="hero-hint">
              The week shown here is invented. Point at or tap a block to see what it is, or pick a
              calendar below to hide it.
            </p>
          </div>
          <div className="hero-canvas">
            <WeekCanvas
              weekStart={weekStart}
              events={events.filter((e) => !hiddenCategories.has(e.category))}
            />
            <Legend events={events} hiddenCategories={hiddenCategories} onToggle={onToggleCategory} />
          </div>
        </div>

        <section className="notes">
          <div>
            <h2>How to read it</h2>
            <p>
              Each column is a day, from 07:00 to 23:00. Each block is an event, and its height is how
              long it lasts. The colour is the calendar it belongs to, unless you gave that event a
              colour of its own.
            </p>
          </div>
          <div>
            <h2>What it can see</h2>
            <p>
              Signing in gives read-only access to your Google Calendar, plus your name and email.
              Rothko Cal cannot change your events and keeps no copy of them. Your sign-in stays in an
              encrypted cookie for up to 14 days, or until you sign out.
            </p>
          </div>
        </section>

        <Shelf currentWeekStart={weekStart} refreshKey={0} source={demoSource} hiddenCategories={hiddenCategories} />
      </main>
    </AppFrame>
  );
}
