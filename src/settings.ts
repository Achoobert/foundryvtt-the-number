import { DEFAULT_NUMBER, DEFAULT_SINGLE_DIGIT_CHANCE, MODULE_ID } from '~/constants';
import { cleanDigits } from '~/sequence';
import { onPositionSettingChanged, resetPosition } from '~/cursor';

const s = () => game.settings!;

export function isEnabled(): boolean {
  return s().get(MODULE_ID, 'enabled');
}

export function getDigits(): string {
  return cleanDigits(s().get(MODULE_ID, 'number'), DEFAULT_NUMBER);
}

/** 0..1 */
export function getSingleDigitChance(): number {
  const pct = Number(s().get(MODULE_ID, 'singleDigitChance'));
  if (!Number.isFinite(pct)) return DEFAULT_SINGLE_DIGIT_CHANCE / 100;
  return Math.min(100, Math.max(0, pct)) / 100;
}

function isActiveGm(): boolean {
  const active = game.users?.activeGM;
  return !!active && active.id === game.user?.id;
}

/**
 * Settings menu entry that resets the cursor instead of opening a window.
 * Foundry calls `new Type().render(true)` for menu buttons.
 */
class ResetPositionMenu extends foundry.applications.api.ApplicationV2 {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  override async render(..._args: any[]): Promise<this> {
    await resetPosition();
    ui.notifications?.info(game.i18n!.localize('DG_NUMBER.reset.done'));
    return this;
  }
}

export function registerSettings(): void {
  s().register(MODULE_ID, 'enabled', {
    name: 'DG_NUMBER.settings.enabled.name',
    hint: 'DG_NUMBER.settings.enabled.hint',
    scope: 'world',
    config: true,
    type: Boolean,
    default: true,
  });

  s().register(MODULE_ID, 'number', {
    name: 'DG_NUMBER.settings.number.name',
    hint: 'DG_NUMBER.settings.number.hint',
    scope: 'world',
    config: true,
    type: String,
    default: DEFAULT_NUMBER,
    onChange: () => {
      // A new number starts from its first digit. One client does the write.
      if (isActiveGm()) void resetPosition();
    },
  });

  s().register(MODULE_ID, 'singleDigitChance', {
    name: 'DG_NUMBER.settings.singleDigitChance.name',
    hint: 'DG_NUMBER.settings.singleDigitChance.hint',
    scope: 'world',
    config: true,
    type: Number,
    range: { min: 0, max: 100, step: 1 },
    default: DEFAULT_SINGLE_DIGIT_CHANCE,
  });

  s().register(MODULE_ID, 'position', {
    name: 'DG_NUMBER.settings.position.name',
    hint: 'DG_NUMBER.settings.position.hint',
    scope: 'world',
    config: true,
    type: Number,
    default: 0,
    onChange: (value) => onPositionSettingChanged(Number(value)),
  });

  s().register(MODULE_ID, 'localPosition', {
    scope: 'client',
    config: false,
    type: Number,
    default: 0,
  });

  s().registerMenu(MODULE_ID, 'resetMenu', {
    name: 'DG_NUMBER.reset.name',
    label: 'DG_NUMBER.reset.label',
    hint: 'DG_NUMBER.reset.hint',
    icon: 'fas fa-rotate-left',
    type: ResetPositionMenu as never,
    restricted: true,
  });
}
