import { useEffect, useRef, useState } from "react";
import "./styles/canvas.css";
import { api } from "./api";
import { addDays, startOfWeek, toISODate } from "./dateUtils";
import { demoSource } from "./demoData";
import Landing from "./components/Landing";
import AppFrame from "./components/AppFrame";
import Masthead from "./components/Masthead";
import WeekCanvas from "./components/WeekCanvas";
import Legend from "./components/Legend";
import Shelf from "./components/Shelf";
import ExportBar from "./components/ExportBar";
import ExportHeader from "./components/ExportHeader";

const IS_DEMO = window.location.pathname.replace(/\/+$/, "") === "/demo";
const SIGNED_OUT = { loading: false, authenticated: false, user: null };

export default function App() {
  // The demo never calls the backend: it starts "signed in" to the sample data.
  const [authState, setAuthState] = useState({ loading: !IS_DEMO, authenticated: IS_DEMO, user: null });
  const source = IS_DEMO ? demoSource : api;
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [events, setEvents] = useState([]);
  const [shelfWeeks, setShelfWeeks] = useState([]);
  const [eventsError, setEventsError] = useState(null);
  const [hiddenCategories, setHiddenCategories] = useState(() => new Set());
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const weekExportRef = useRef(null);
  const shelfExportRef = useRef(null);

  const toggleCategory = (category) => {
    if (category === "Personal") return;
    setHiddenCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  // "Personal" can never get into hiddenCategories (see toggleCategory).
  const visibleEvents = events.filter((ev) => !hiddenCategories.has(ev.category));

  // The toggles also control the shelf, so list calendars that only appear in its past weeks.
  const legendEvents = [
    ...events,
    ...shelfWeeks.flatMap((w) => w.blocks.map((b) => ({ category: b.category, categoryColor: b.color }))),
  ];

  useEffect(() => {
    if (IS_DEMO) return;
    api
      .me()
      .then((data) => {
        if (data.unauthenticated || !data.authenticated) {
          setAuthState(SIGNED_OUT);
        } else {
          setAuthState({ loading: false, authenticated: true, user: data });
        }
      })
      .catch(() => setAuthState(SIGNED_OUT)); // backend unreachable: still show the landing page
  }, []);

  useEffect(() => {
    if (!authState.authenticated) return;
    let cancelled = false;
    setEventsError(null);
    source
      .events(toISODate(weekStart))
      .then((data) => {
        if (cancelled) return;
        if (data.unauthenticated) {
          setAuthState(SIGNED_OUT);
        } else {
          setEvents(data.events);
        }
      })
      .catch((err) => !cancelled && setEventsError(err.message))
      .finally(() => !cancelled && setRefreshing(false));
    return () => {
      cancelled = true;
    };
  }, [authState.authenticated, source, weekStart, refreshKey]);

  if (authState.loading) {
    return <div className="state-note">Loading…</div>;
  }

  if (!authState.authenticated) {
    return <Landing hiddenCategories={hiddenCategories} onToggleCategory={toggleCategory} />;
  }

  const refresh = () => {
    setRefreshing(true); // cleared when the events request settles; week changes don't set it
    setRefreshKey((k) => k + 1);
  };

  const logout = () => api.logout().then(() => setAuthState(SIGNED_OUT));

  return (
    <AppFrame user={authState.user} onLogout={logout}>
      <main>
        {IS_DEMO && (
          <p className="notice demo-note">
            This is a demo with invented events. <a href={api.loginUrl}>Sign in with Google</a> to see your own week.
          </p>
        )}
        <div className="app-shell">
          <Masthead
            weekStart={weekStart}
            onPrevWeek={() => setWeekStart((d) => addDays(d, -7))}
            onNextWeek={() => setWeekStart((d) => addDays(d, 7))}
            onRefresh={refresh}
            refreshing={refreshing}
          />

          {eventsError && <div className="state-note">Couldn't load events: {eventsError}</div>}

          <WeekCanvas weekStart={weekStart} events={visibleEvents} />
          <Legend events={legendEvents} hiddenCategories={hiddenCategories} onToggle={toggleCategory} />
          <ExportBar targetRef={weekExportRef} filenameBase={`rothko-cal-week-${toISODate(weekStart)}`} />

          <Shelf
            currentWeekStart={weekStart}
            refreshKey={refreshKey}
            exportRef={shelfExportRef}
            source={source}
            hiddenCategories={hiddenCategories}
            onLoad={setShelfWeeks}
          />
          <ExportBar targetRef={shelfExportRef} filenameBase={`rothko-cal-shelf-${toISODate(weekStart)}`} />

          <div ref={weekExportRef} className="export-frame">
            <ExportHeader weekStart={weekStart} />
            <div className="export-body">
              <WeekCanvas weekStart={weekStart} events={visibleEvents} />
              <Legend events={events} hiddenCategories={hiddenCategories} />
            </div>
          </div>
        </div>
      </main>
    </AppFrame>
  );
}
