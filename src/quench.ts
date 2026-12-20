import { DEFAULT_NUMBER, MODULE_ID } from '~/constants';
import { cleanDigits, digitsFor, nextValue, toFace } from '~/sequence';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Ctx = {
  describe: (name: string, fn: () => void) => void;
  it: (name: string, fn: () => unknown) => void;
  before: (fn: () => unknown) => void;
  after: (fn: () => unknown) => void;
  beforeEach: (fn: () => unknown) => void;
  assert: any;
};

const N = DEFAULT_NUMBER;
const never = () => 0.99;
const always = () => 0;

export function registerQuenchTests(): void {
  Hooks.on(
    'quenchReady' as never,
    ((quench: any) => {
      quench.registerBatch(
        `${MODULE_ID}.sequence`,
        (ctx: Ctx) => {
          const { describe, it, assert } = ctx;

          describe('digit rules', () => {
            it('d100 reads two digits at a time', () => {
              const out: number[] = [];
              let pos = 0;
              for (let i = 0; i < 8; i += 1) {
                const step = nextValue(N, pos, 100, 0.1, never);
                out.push(step.value);
                pos = step.newPos;
              }
              assert.deepEqual(out, [52, 7, 42, 74, 87, 79, 6, 94]);
            });

            it('d100 reads one digit when the single-digit roll hits', () => {
              const step = nextValue(N, 0, 100, 0.1, always);
              assert.equal(step.value, 5);
              assert.equal(step.newPos, 1);
              assert.equal(step.digitsRead, '5');
            });

            it('wraps at the end of the number', () => {
              const last = N.length - 1;
              const step = nextValue(N, last, 100, 0, never);
              assert.equal(step.digitsRead, '45');
              assert.equal(step.newPos, 1);
            });

            it('00 and 0 become the max face', () => {
              assert.equal(toFace(0, 100), 100);
              assert.equal(toFace(0, 10), 10);
              assert.equal(nextValue('00', 0, 100, 0, never).value, 100);
            });

            it('small dice read one digit and wrap into range', () => {
              assert.equal(digitsFor(6), 1);
              assert.equal(digitsFor(20), 2);
              assert.equal(toFace(7, 6), 1);
              assert.equal(toFace(9, 4), 1);
              assert.equal(toFace(6, 6), 6);
              assert.equal(nextValue(N, 2, 10, 0, never).value, 10); // digit 0
            });

            it('cleans junk out of the number', () => {
              assert.equal(cleanDigits('52,074 274', N), '52074274');
              assert.equal(cleanDigits('abc', N), N);
            });
          });

          describe('live rolls', () => {
            const keys = ['enabled', 'number', 'singleDigitChance', 'position'] as const;
            const saved: Record<string, unknown> = {};
            const set = (k: string, v: unknown) =>
              game.settings!.set(MODULE_ID as never, k as never, v as never);
            const get = (k: string) => game.settings!.get(MODULE_ID as never, k as never);

            ctx.before(async () => {
              for (const k of keys) saved[k] = get(k);
            });
            ctx.after(async () => {
              for (const k of keys) await set(k, saved[k]);
            });
            ctx.beforeEach(async () => {
              await set('enabled', true);
              await set('number', N);
              await set('singleDigitChance', 0);
              await set('position', 0);
            });

            it('1d100 rolls follow the number', async () => {
              const totals: number[] = [];
              for (let i = 0; i < 3; i += 1) {
                const roll = await new Roll('1d100').evaluate();
                totals.push(roll.total as number);
              }
              assert.deepEqual(totals, [52, 7, 42]);
              assert.equal(get('position'), 6);
            });

            it('3d6 reads one digit per die', async () => {
              const roll = await new Roll('3d6').evaluate();
              const faces = (roll.dice[0].results as { result: number }[]).map((r) => r.result);
              assert.deepEqual(faces, [5, 2, 6]); // 5, 2, 0 -> 6
            });

            it('max/min evaluation does not spend digits', async () => {
              await new Roll('1d100').evaluate({ maximize: true });
              assert.equal(get('position'), 0);
            });

            it('disabled means normal rolls and no cursor movement', async () => {
              await set('enabled', false);
              await new Roll('1d100').evaluate();
              assert.equal(get('position'), 0);
            });

            it('reset goes back to the first digit', async () => {
              await new Roll('1d100').evaluate();
              const api = (game.modules!.get(MODULE_ID) as any).api;
              await api.reset();
              assert.equal(get('position'), 0);
              const roll = await new Roll('1d100').evaluate();
              assert.equal(roll.total, 52);
            });
          });
        },
        { displayName: 'Delta Green: The Number' },
      );
    }) as never,
  );
}
