import { isEnabled } from '~/settings';
import { nextDieValue } from '~/socket';

type RollOptions = Partial<foundry.dice.terms.DiceTerm.EvaluationOptions> & {
  minimize?: boolean;
  maximize?: boolean;
};

/**
 * Replace each die result with the next digits of the number.
 * Same hook point as fumble-switch: Die#roll runs once per die, before
 * modifiers (keep, reroll, explode) and before the system reads the total.
 */
export function patchDieRoll(): void {
  const proto = foundry.dice.terms.Die.prototype;
  const originalRoll = proto.roll;

  proto.roll = async function patchedRoll(
    this: foundry.dice.terms.Die,
    options?: RollOptions,
  ): Promise<foundry.dice.terms.DiceTerm.Result> {
    const result = (await originalRoll.call(this, options)) as DgnDieResult;

    // Min/max evaluations are not real rolls; do not spend digits on them.
    if (options?.minimize || options?.maximize) return result;
    if (!isEnabled()) return result;

    const faces = Number(this.faces);
    if (!Number.isFinite(faces) || faces < 1) return result;

    const step = await nextDieValue(faces);
    result.dgnOriginal = result.result;
    result.result = step.value;
    return result;
  } as typeof proto.roll;
}
