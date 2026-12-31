# smpte-timecode-ts

Zero-dependency TypeScript utilities for SMPTE timecode formatting (`HH:MM:SS:FF`), cumulative multi-scene offset math, and silence-aware subtitle cue lookup.

Extracted from the 24fps interactive short-film engine powering [felixutomi.com](https://felixutomi.com).

## Features

- Format and parse SMPTE timecodes at any frame rate (24, 25, 30, 60 fps).
- Compute cumulative reel duration and per-chapter start offsets safely.
- Resolve active subtitle cues strictly during spoken windows so captions vanish cleanly during silence gaps.

## Usage

```ts
import {
  formatSmpteTimecode,
  getActiveCueAtTime,
  parseSmpteTimecode,
} from "smpte-timecode-ts";

const tc = formatSmpteTimecode(65.5, 24); // "00:01:05:12"
const sec = parseSmpteTimecode(tc, 24);   // 65.5

const active = getActiveCueAtTime(1.5, [
  { start: 0.96, end: 3.12, text: "Easy now, pull up a chair." },
  { start: 3.58, end: 5.4, text: "No boring resume today." },
]);
```

## Development

```bash
npm install
npm test
```

## License

MIT © [Felix Utomi](https://felixutomi.com)
