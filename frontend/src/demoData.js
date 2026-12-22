// Invented weeks for the landing page and /demo. No network and no real calendar data.
// Same shape as the `api` methods in api.js. Seeded by week, so a given week always looks the same.
import { addDays, toISODate } from "./dateUtils.js";

const COLORS = {
  Personal: "#a47ae2",
  "Client work": "#f83a22",
  Studio: "#ffad46",
  Teaching: "#4986e7",
  Health: "#16a765",
};
const TENTATIVE = "#fbd75b";

// [day, start, end, category, title, chance of appearing]
const PATTERN = [
  [0, 9.5, 11.5, "Personal", "Brunch with family", 0.8],
  [0, 16, 19, "Studio", "Print the week's edits", 0.6],
  [1, 7.5, 8.5, "Health", "Morning run", 0.7],
  [1, 9.5, 13, "Client work", "Brand shoot, half day", 0.9],
  [1, 14, 18, "Studio", "Photo edit", 0.9],
  [1, 19, 20.5, "Teaching", "Physics tutorial", 0.8],
  [2, 9, 10, "Client work", "Kickoff call", 0.7],
  [2, 10.5, 15.5, "Studio", "Deep work", 0.9],
  [2, 17, 21, "Teaching", "Evening classes", 0.8],
  [3, 7.5, 8.5, "Health", "Swim", 0.7],
  [3, 10, 17.5, "Client work", "Conference coverage", 0.8],
  [3, 19.5, 22, "Personal", "Dinner with friends", 0.7],
  [4, 9, 12.5, "Studio", "Write and plan", 0.9],
  [4, 13.5, 15, "Client work", "Review with client", 0.8],
  [4, 16, 20, "Teaching", "Exam prep group", 0.8],
  [5, 7.5, 8.5, "Health", "Morning run", 0.6],
  [5, 9.5, 12, "Client work", "Deliver gallery", 0.9],
  [5, 13, 17, "Studio", "Portfolio update", 0.8],
  [5, 18.5, 22.5, "Personal", "Concert", 0.7],
  [6, 9, 12, "Teaching", "Saturday lessons", 0.9],
  [6, 13.5, 15, "Health", "Climbing", 0.7],
  [6, 16, 22, "Personal", "Beach and barbecue", 0.8],
];

function seededRandom(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function demoWeek(isoWeekStart) {
  const random = seededRandom(Number(isoWeekStart.replaceAll("-", "")));
  return PATTERN.flatMap(([day, start, end, category, title, chance]) => {
    const present = random() < chance;
    const trim = random() < 0.4 ? 0.5 : 0; // trimming only, so events never overlap
    const tentative = random() < 0.08;
    if (!present) return [];
    return [{
      day,
      start,
      end: end - trim,
      title: tentative ? `${title} (tentative)` : title,
      category,
      categoryColor: COLORS[category],
      statusColor: tentative ? TENTATIVE : null,
    }];
  });
}

export const demoSource = {
  events: async (weekStart) => ({ weekStart, events: demoWeek(weekStart) }),
  weeksSummary: async (end, count = 5) => ({
    weeks: Array.from({ length: count }, (_, i) => {
      const weekStart = toISODate(addDays(new Date(`${end}T00:00:00`), -7 * (count - 1 - i)));
      return {
        weekStart,
        blocks: demoWeek(weekStart).map((e) => ({ day: e.day, start: e.start, end: e.end, category: e.category, color: e.categoryColor, statusColor: e.statusColor })),
      };
    }),
  }),
};
