import { test } from "node:test";
import assert from "node:assert/strict";
import { laneEvents } from "./lanes.js";

const place = (events) => laneEvents(events).map((e) => [e.start, e.lane, e.lanes]);

test("separate and back-to-back events use the full column", () => {
  assert.deepEqual(place([{ start: 9, end: 10 }, { start: 10, end: 11 }]), [[9, 0, 1], [10, 0, 1]]);
});

test("overlapping events split the column whatever their position in the list", () => {
  // The old index-parity rule put events 0 and 2 in the same lane.
  assert.deepEqual(
    place([{ start: 10, end: 17 }, { start: 7, end: 8 }, { start: 11, end: 14 }]),
    [[7, 0, 1], [10, 0, 2], [11, 1, 2]]
  );
});

test("three at once get three lanes, and freed lanes are reused", () => {
  assert.deepEqual(
    place([{ start: 9, end: 12 }, { start: 9.5, end: 10 }, { start: 9.75, end: 11 }, { start: 10.5, end: 12 }]),
    [[9, 0, 3], [9.5, 1, 3], [9.75, 2, 3], [10.5, 1, 3]]
  );
});
