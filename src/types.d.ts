declare global {
  interface SettingConfig {
    'delta-green-number.enabled': boolean;
    'delta-green-number.number': string;
    'delta-green-number.singleDigitChance': number;
    'delta-green-number.position': number;
    'delta-green-number.localPosition': number;
  }

  interface DgnDieResult extends foundry.dice.terms.DiceTerm.Result {
    /** The random result Foundry rolled before the number replaced it. */
    dgnOriginal?: number;
  }
}

export {};
