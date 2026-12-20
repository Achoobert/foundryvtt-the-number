import { MODULE_ID } from '~/constants';
import { nextValue, type SequenceStep } from '~/sequence';
import { getDigits, getSingleDigitChance } from '~/settings';

const s = () => game.settings!;

/**
 * The active GM keeps the shared cursor in memory and saves it to the world
 * setting after each read. Reads go through a queue so two rolls landing at
 * the same time still take digits in order.
 */
let sharedPos: number | null = null;
let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

export function onPositionSettingChanged(value: number): void {
  sharedPos = Number.isFinite(value) ? value : 0;
}

/** Shared cursor. Only call on the active GM's client. */
export function advanceShared(faces: number): Promise<SequenceStep> {
  return enqueue(async () => {
    if (sharedPos === null) sharedPos = Number(s().get(MODULE_ID, 'position')) || 0;
    const step = nextValue(getDigits(), sharedPos, faces, getSingleDigitChance());
    sharedPos = step.newPos;
    await s().set(MODULE_ID, 'position', step.newPos);
    return step;
  });
}

/** This client's own cursor, used when no GM is around to answer. */
export function advanceLocal(faces: number): Promise<SequenceStep> {
  return enqueue(async () => {
    const pos = Number(s().get(MODULE_ID, 'localPosition')) || 0;
    const step = nextValue(getDigits(), pos, faces, getSingleDigitChance());
    await s().set(MODULE_ID, 'localPosition', step.newPos);
    return step;
  });
}

/** Back to the first digit. GM only for the shared cursor; always resets this client's local one. */
export function resetPosition(): Promise<void> {
  return enqueue(async () => {
    if (game.user?.isGM) {
      sharedPos = 0;
      await s().set(MODULE_ID, 'position', 0);
    }
    await s().set(MODULE_ID, 'localPosition', 0);
  });
}
