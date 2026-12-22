// Events that overlap in time sit side by side: each takes the first free lane, and every event in a
// run of overlapping events gets the same lane count, so none covers another.
export function laneEvents(dayEvents) {
  const out = [];
  let group = [];
  let laneEnds = [];
  let groupEnd = -Infinity;

  const closeGroup = () => {
    for (const ev of group) out.push({ ...ev, lanes: laneEnds.length });
    group = [];
    laneEnds = [];
  };

  for (const ev of [...dayEvents].sort((a, b) => a.start - b.start || b.end - a.end)) {
    if (ev.start >= groupEnd) closeGroup();
    const free = laneEnds.findIndex((end) => end <= ev.start);
    const lane = free === -1 ? laneEnds.length : free;
    laneEnds[lane] = ev.end;
    group.push({ ...ev, lane });
    groupEnd = Math.max(groupEnd, ev.end);
  }
  closeGroup();
  return out;
}
