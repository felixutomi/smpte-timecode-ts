import test from "node:test";
import assert from "node:assert/strict";
import {
  clampIndex,
  formatSmpteTimecode,
  getActiveCueAtTime,
  getSegmentStartOffset,
  getTotalDuration,
  parseSmpteTimecode,
} from "../src/index.js";

test("formats and parses 24fps SMPTE timecodes", () => {
  assert.equal(formatSmpteTimecode(0), "00:00:00:00");
  assert.equal(formatSmpteTimecode(65.5, 24), "00:01:05:12");
  assert.equal(formatSmpteTimecode(-5, 24), "00:00:00:00");
  assert.equal(parseSmpteTimecode("00:01:05:12", 24), 65.5);
  assert.equal(parseSmpteTimecode("00:00:00:30", 24), null);
});

test("computes cumulative chapter durations and offsets", () => {
  const chapters = [{ durationSec: 10 }, { durationSec: 12 }, { durationSec: 8 }];
  assert.equal(getTotalDuration(chapters), 30);
  assert.equal(getSegmentStartOffset(chapters, 0), 0);
  assert.equal(getSegmentStartOffset(chapters, 2), 22);
  assert.equal(clampIndex(99, chapters.length), 2);
});

test("resolves spoken subtitle cues and hides captions during silence", () => {
  const cues = [
    { start: 0.96, end: 3.12, text: "Easy now, pull up a chair." },
    { start: 3.58, end: 5.4, text: "No boring resume today." },
  ];
  assert.equal(getActiveCueAtTime(0.2, cues), null);
  assert.equal(getActiveCueAtTime(1.5, cues)?.index, 0);
  assert.equal(getActiveCueAtTime(3.35, cues), null);
  assert.equal(getActiveCueAtTime(4.0, cues)?.index, 1);
});
