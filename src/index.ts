export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

export interface TimedSegment {
  durationSec: number;
}

export const DEFAULT_CINEMA_FPS = 24;

export function clampIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  if (index < 0) return 0;
  if (index >= total) return total - 1;
  return Math.floor(index);
}

export function getTotalDuration(segments: readonly TimedSegment[]): number {
  return segments.reduce((sum, segment) => sum + Math.max(0, segment.durationSec), 0);
}

export function getSegmentStartOffset(
  segments: readonly TimedSegment[],
  segmentIndex: number
): number {
  const safeIndex = clampIndex(segmentIndex, segments.length);
  let offset = 0;
  for (let i = 0; i < safeIndex; i += 1) {
    offset += Math.max(0, segments[i].durationSec);
  }
  return offset;
}

export function formatSmpteTimecode(
  totalSeconds: number,
  fps = DEFAULT_CINEMA_FPS
): string {
  const safeFps = Math.max(1, Math.round(fps));
  const clamped = Math.max(0, totalSeconds);
  const wholeSeconds = Math.floor(clamped);
  const frames = Math.min(
    safeFps - 1,
    Math.floor((clamped - wholeSeconds) * safeFps)
  );
  const hours = Math.floor(wholeSeconds / 3600);
  const minutes = Math.floor((wholeSeconds % 3600) / 60);
  const seconds = wholeSeconds % 60;

  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
}

export function parseSmpteTimecode(
  timecode: string,
  fps = DEFAULT_CINEMA_FPS
): number | null {
  const match = /^(\d{2}):(\d{2}):(\d{2}):(\d{2})$/.exec(timecode.trim());
  if (!match) return null;
  const safeFps = Math.max(1, Math.round(fps));
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  const frames = Number(match[4]);
  if (minutes >= 60 || seconds >= 60 || frames >= safeFps) {
    return null;
  }
  return hours * 3600 + minutes * 60 + seconds + frames / safeFps;
}

/**
 * Resolves the active subtitle cue only while playback falls inside a spoken window.
 * Returns null during silence so stale captions do not linger on screen.
 */
export function getActiveCueAtTime(
  currentTimeSec: number,
  cues: readonly SubtitleCue[],
  leadInSec = 0.04,
  hangOverSec = 0.14
): { cue: SubtitleCue; index: number } | null {
  if (cues.length === 0 || currentTimeSec < 0) return null;

  for (let i = 0; i < cues.length; i += 1) {
    const prevEnd = i > 0 ? cues[i - 1].end : -1;
    const nextStart = i + 1 < cues.length ? cues[i + 1].start : Infinity;

    const start = Math.max(prevEnd, cues[i].start - leadInSec, 0);
    const end = Math.min(nextStart - 0.01, cues[i].end + hangOverSec);

    if (currentTimeSec >= start && currentTimeSec <= end) {
      return { cue: cues[i], index: i };
    }
  }

  return null;
}
