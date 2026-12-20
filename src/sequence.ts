/**
 * Pure digit-eating logic. No Foundry globals here, so Quench can test it directly.
 */

export interface SequenceStep {
  /** Final die face, 1..faces. */
  value: number;
  /** Cursor after this read, already wrapped into 0..digits.length-1. */
  newPos: number;
  /** The digits that were read, e.g. "52" or "5". */
  digitsRead: string;
}

/** Keep only 0-9. Empty input falls back to the given default. */
export function cleanDigits(raw: string, fallback: string): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  return digits.length > 0 ? digits : fallback;
}

/** How many digits a die of this size wants before the single-digit roll. */
export function digitsFor(faces: number): number {
  if (faces <= 10) return 1;
  if (faces <= 100) return 2;
  return String(faces - 1).length;
}

/** Map a read number onto 1..faces. 0 (or any multiple of faces) becomes the max face. */
export function toFace(n: number, faces: number): number {
  const v = n % faces;
  return v === 0 ? faces : v;
}

/**
 * Read the next value for a die.
 * @param digits     The number as a digit string.
 * @param pos        Cursor into digits. Any integer; it is wrapped.
 * @param faces      Die size.
 * @param singleDigitChance  0..1 chance a multi-digit die reads only one digit.
 * @param rng        Random source in [0, 1), injectable for tests.
 */
export function nextValue(
  digits: string,
  pos: number,
  faces: number,
  singleDigitChance: number,
  rng: () => number = Math.random,
): SequenceStep {
  const len = digits.length;
  let cursor = ((Math.trunc(pos) % len) + len) % len;

  let count = digitsFor(faces);
  if (count > 1 && rng() < singleDigitChance) count = 1;

  let read = '';
  for (let i = 0; i < count; i += 1) {
    read += digits[cursor];
    cursor = (cursor + 1) % len;
  }

  return { value: toFace(Number(read), faces), newPos: cursor, digitsRead: read };
}
