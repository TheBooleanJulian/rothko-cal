import { useEffect, useState } from "react";
import { api } from "../api";
import { toISODate, weekNumber, addDays } from "../dateUtils";
import { laneEvents } from "../lanes";
import ExportHeader from "./ExportHeader";

const DAY_HOURS = 24;
const DAYS = [0, 1, 2, 3, 4, 5, 6];

function ShelfGrid({ weeks, currentWeekStart }) {
  return (
    <div className="shelf">
      {weeks.map((week) => {
        const isCurrent = week.weekStart === toISODate(currentWeekStart);
        return (
          <div className="page-item" key={week.weekStart}>
            <div className={`page${isCurrent ? " current" : ""}`}>
              {DAYS.map((day) => (
                <div className="page-day" key={day}>
                  {laneEvents(week.blocks.filter((b) => b.day === day)).map((b, bi) => (
                    <div
                      key={bi}
                      className="p-block"
                      style={{
                        top: `${(b.start / DAY_HOURS) * 100}%`,
                        height: `${Math.max(((b.end - b.start) / DAY_HOURS) * 100, 2)}%`,
                        left: `${(b.lane * 100) / b.lanes}%`,
                        width: `${100 / b.lanes}%`,
                        background: b.statusColor || b.color,
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
            <div className="page-num">W{weekNumber(addDays(new Date(week.weekStart), 3))}</div>
          </div>
        );
      })}
    </div>
  );
}

export default function Shelf({ currentWeekStart, refreshKey, exportRef, source = api, hiddenCategories, onLoad }) {
  const [weeks, setWeeks] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    source
      .weeksSummary(toISODate(currentWeekStart), 5)
      .then((data) => {
        if (cancelled) return;
        if (data.unauthenticated) {
          setError("unauthenticated");
        } else {
          setWeeks(data.weeks);
          onLoad?.(data.weeks);
        }
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [currentWeekStart, refreshKey, source, onLoad]);

  if (error) return null;
  if (!weeks) return null;

  const visibleWeeks = weeks.map((week) => ({
    ...week,
    blocks: week.blocks.filter((b) => !hiddenCategories?.has(b.category)),
  }));

  return (
    <>
      <div className="shelf-heading">
        <h2>The shelf</h2>
        <span>{weeks.length} pages / current + past 4 weeks</span>
      </div>
      <ShelfGrid weeks={visibleWeeks} currentWeekStart={currentWeekStart} />

      <div ref={exportRef} className="export-frame">
        <ExportHeader weekStart={currentWeekStart} />
        <div className="export-body">
          <div className="shelf-heading">
            <h2>The shelf</h2>
          </div>
          <ShelfGrid weeks={visibleWeeks} currentWeekStart={currentWeekStart} />
        </div>
      </div>
    </>
  );
}
