# Anker Solarbank extension for the original Sunsynk Power Flow Card

This folder contains a minimal extension for
[`slipx06/sunsynk-power-flow-card`](https://github.com/slipx06/sunsynk-power-flow-card)
that adds the Anker Solarbank 2 Pro (`A17C1`) as a selectable inverter model.

## Scope

- Adds `anker-solarbank` to the inverter model list in the editor
- Adds the `AnkerSolarbank` inverter brand class with:
  - Anker Solarbank product image
  - Status groups for charging, discharging, bypass, fully charged and standby
- Works for status and battery status display
- Does not include Anker entity auto-discovery or any other changes from the fork

Tested against upstream `main` (version 7.5.8, commit `0b93fc8`): patch applies
cleanly, `tsc --noEmit` and `npm run build` succeed.

## Contents

- `patch/anker-solarbank.patch` – complete Git patch against upstream `main`
- `files/src/inverters/brands/anker-solarbank.ts` – the new brand class as a loose file

## Apply

```bash
cd sunsynk-power-flow-card
git apply /path/to/anker-solarbank.patch
npm install
npm run build
```

After building, the inverter model dropdown contains **Anker Solarbank**:

```yaml
type: custom:sunsynk-power-flow-card
inverter:
  model: anker-solarbank
```

## Manual integration

If you prefer to integrate the changes manually:

1. Copy `files/src/inverters/brands/anker-solarbank.ts` into
   `src/inverters/brands/anker-solarbank.ts`.
2. Add `AnkerSolarbank = 'anker-solarbank'` to `InverterModel` in `src/types.ts`.
3. Add `Bypass = 'bypass'` and `FullyCharged = 'fullycharged'` to
   `InverterStatuses` in `src/inverters/dto/inverter-settings.dto.ts`.
4. Import `AnkerSolarbank` in `src/inverters/inverter-factory.ts` and add the
   matching `case InverterModel.AnkerSolarbank` returning `new AnkerSolarbank()`.
5. Optionally special-case the display label `Anker Solarbank` in
   `src/editor.ts` (see patch).
6. Add the `bypass` and `fullycharged` keys to `src/localize/languages/en.json`
   and `de.json` (other languages fall back to English).

The patch contains all of these changes.
