import { MODULE_ID } from '~/constants';
import { registerSettings, getDigits } from '~/settings';
import { patchDieRoll } from '~/patch';
import { registerSocket } from '~/socket';
import { resetPosition } from '~/cursor';
import { registerQuenchTests } from '~/quench';

Hooks.once('init', () => {
  registerSettings();
  patchDieRoll();
  registerQuenchTests();
});

Hooks.once('ready', () => {
  registerSocket();

  const mod = game.modules?.get(MODULE_ID) as unknown as { api?: unknown } | undefined;
  if (mod) {
    mod.api = {
      /** Back to the first digit. */
      reset: resetPosition,
      /** Where the shared cursor sits, and the digits coming up next. */
      peek: () => {
        const digits = getDigits();
        const pos = Number(game.settings!.get(MODULE_ID, 'position')) || 0;
        return { position: pos, next: (digits + digits).slice(pos, pos + 8) };
      },
    };
  }
});
