# Delta Green: The Number

A Foundry VTT (v13/v14) module for the Delta Green scenario _The Last Equation_.
While it is enabled, every die roll reads the next digits of
**52074274877906944** instead of rolling at random.

## Install

```
https://github.com/achoobert/foundryvtt-delta-green-number/releases/latest/download/module.json
```

## How the dice read the number

- A d100 (or any die over 10 sides) reads the next **two** digits: 52, 07, 42, 74...
- 10% of the time it reads only **one** digit, so 52 comes out as 5.
- A d10 or smaller reads one digit.
- The value wraps into the die's range: `00` on a d100 is 100, `0` on a d10 is 10, a 7 on a d6 is 1.
- At the end of the number it loops back to the start.

The whole table shares one place in the number. The active GM keeps track of it and
players ask the GM over the socket. If no GM is online, each player falls back to a
place of their own.

Rolls made with "maximize" or "minimize" (damage previews and such) do not use up digits.

## Settings (GM)

- **Dice follow the number** - turn the effect on or off.
- **The number** - change the digits. Changing it starts over.
- **Single digit chance (%)** - default 10.
- **Position in the number** - which digit is next. Set to 0 to start over.
- **Start over** - button that resets to the first digit.

Macro access: `game.modules.get('delta-green-number').api.reset()` and `.api.peek()`.

## Develop

```bash
cp fvtt.config.example.js fvtt.config.js   # set userDataPath
npm install
npm run build        # builds and copies into <userDataPath>/Data/modules/delta-green-number
npm run watch
npm run format
npm run test:e2e     # needs Foundry up with the test world, Quench and this module enabled
```

## License

MIT
