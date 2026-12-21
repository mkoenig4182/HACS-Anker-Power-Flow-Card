# HACS-Anker-Power-Flow-Card

![Anker Power Flow Card](docs/images/screenshot-full.png)

Angepasste Power-Flow-Card für Home Assistant zur Darstellung der **Anker Solarbank 2 Pro (A17C1)** auf Basis der Integration [`thomluther/ha-anker-solix`](https://github.com/thomluther/ha-anker-solix). Die Karte baut auf der [Sunsynk Power Flow Card](https://github.com/slipx06/sunsynk-power-flow-card) von slipx06 auf und wurde für die Anker-Sensorik, Statusmeldungen, Optik und automatische Entity-Erkennung erweitert.

## Funktionen

- Zwei Betriebsarten: **Anker-System** (`system_mode: anker`, nur `ha-anker-solix`-Entitäten, schlanker Editor) und **Manuell** (`system_mode: manual`, alle Batterie-/Systemvarianten)
- Geräteauswahl im Editor mit automatischem Befüllen der Entitäten (Button „Entitäten automatisch befüllen“)
- Unterstützt alle drei Layouts: `compact`, `lite` und `full`
- Anker-Solarbank-Bild und -Status (Laden, Entladen, Bypass, Voll geladen, Standby) über den Mode-Sensor (`charging_status_desc`)
- Automatische Entity-Erkennung für `ha-anker-solix` (System- und Gerätesensoren)
- Richtige Vorzeichen für `battery_power_signed` (Laden positiv) und `grid_power_signed` (Import positiv)
- PV1–PV4, Tageswerte und optionaler Batteriespeicher werden automatisch erkannt
- Explizite Entities in `entities:` haben immer Vorrang (auch `none`)
- Alte Konfigurationen mit `custom:sunsynk-power-flow-card` funktionieren über einen Legacy-Tag weiter

## Installation

### HACS (benutzerdefiniertes Repository)

1. In HACS **Benutzerdefinierte Repositories** öffnen.
2. Repository-URL `https://github.com/mkoenig4182/HACS-Anker-Power-Flow-Card` eintragen, Kategorie **Dashboard** (Plugin) wählen und hinzufügen.
3. Die Karte **HACS-Anker-Power-Flow-Card** in HACS installieren.
4. Danach die Ressource `anker-power-flow-card.js` in deinem Dashboard verwenden (HACS legt sie automatisch an).

Release: https://github.com/mkoenig4182/HACS-Anker-Power-Flow-Card/releases/latest

### Manuell

1. `dist/anker-power-flow-card.js` nach `/config/www/anker-power-flow-card/` kopieren.
2. In den Dashboard-Ressourcen eintragen:

```yaml
url: /local/anker-power-flow-card/anker-power-flow-card.js?v=26-12-003
type: module
```

## Verwendung

Im Editor wählst du oben den **Systemtyp**:

- **Anker-System** (`system_mode: anker`): Nur Entitäten der Integration `anker_solix` sind auswählbar. Der Editor ist auf die Solarbank-Bereiche abgeschlankt; generische Felder (3-Phasen, Battery2, Aux, Timer usw.) werden ausgeblendet. Optional wählst du ein Gerät (`anker_device_id`) und befüllst die Entitäten per Button automatisch.
- **Manuell** (`system_mode: manual`): Alle bisherigen Batterie- und Systemvarianten bleiben verfügbar, ohne Einschränkung der Entitätsauswahl.

Ohne `system_mode` gilt `inverter.model: anker-solarbank` als Anker-Modus. Die minimale Konfiguration benötigt nur das Modell `anker-solarbank`. Fehlende Entities werden automatisch aus den Zuständen der `ha-anker-solix`-Integration ermittelt. Voraussetzung ist, dass die Karte geladen ist, nachdem Home Assistant die Sensoren bereitgestellt hat.

```yaml
type: custom:anker-power-flow-card
system_mode: anker
cardstyle: lite
show_solar: true
show_battery: true
show_grid: true
inverter:
  model: anker-solarbank
battery:
  energy: 0
  shutdown_soc: 20
  show_daily: true
solar:
  show_daily: true
  mppts: 4
load:
  show_daily: true
grid:
  show_daily_buy: true
  show_daily_sell: false
  show_nonessential: true
```

### Alle drei Varianten

Die Layouts unterscheiden sich nur über `cardstyle`. Beispiele für `compact`, `lite` und `full` findest du in [`docs/examples/anker-solarbank.rst`](docs/examples/anker-solarbank.rst).

### Auto-Discovery

Erkannt werden unter anderem:

- `inverter_status_59` und `battery_status` ← Mode-Sensor (`_mode`, Attribut `charging_status`)
- `grid_ct_power_172` und `grid_power_169` ← Grid-Leistung (`_grid_power`)
- `inverter_power_175` ← SB-Home-Power (`_sb_home_power`, `_ac_home_power`, `_ac_output_power`)
- `essential_power` ← Home Demand (`_home_demand`), Fallback SB-Home-Power
- `battery_power_190` ← SB-Batterieleistung (`_sb_battery_power`, `_battery_power`)
- `battery_soc_184` ← SB-State-of-Charge (`_sb_state_of_charge`, `_state_of_charge`)
- `pv_total` ← SB-Solarleistung (`_sb_solar_power`, `_solar_power_total`)
- `pv1_power_186` bis `pv4_power_189` ← `_solar_pv1` bis `_solar_pv4`
- Tageswerte ← `_daily_solar_yield`, `_daily_charge`, `_daily_discharge`, `_daily_home_usage`, `_daily_grid_import`, `_daily_grid_export`
- `battery.energy` ← `_battery_energy` (Wh), sofern kein Wert konfiguriert ist

Eigene Entity-IDs kannst du jederzeit in `entities:` überschreiben. Mit `none` blends du einen Sensor aus.

```yaml
entities:
  inverter_status_59: sensor.sb_solarbank_2_pro_mode
  grid_ct_power_172: sensor.system_solarbank_grid_power
  battery_power_190: sensor.system_solarbank_sb_battery_power
  battery_soc_184: sensor.system_solarbank_sb_state_of_charge
  nonessential_power: none
```

## Erweiterung für die Sunsynk Power Flow Card

Im Unterordner [`upstream-extension/anker-solarbank/`](upstream-extension/anker-solarbank/) liegt eine reine Invertermodell-Erweiterung für die originale Sunsynk Power Flow Card: Git-Patch, lose Brand-Datei und README. Sie macht `Anker Solarbank` in der Modell-Auswahl der Sunsynk-Karte verfügbar und kann dem Upstream-Projekt angeboten werden.

## Hinweise

- Der Standardwert für `show_nonessential` bleibt kompatibel; bei `model: anker-solarbank` wird die nicht-essenzielle Last standardmäßig auf `none` gesetzt, damit die Solarbank-Topologie sauber abgebildet wird.
- `grid_power_signed` wird ohne Invertierung übernommen (positiv = Import, negativ = Export).
- `battery_power_signed` wird ohne Invertierung übernommen (positiv = Laden, negativ = Entladen).

## Lizenz

MIT – siehe [LICENSE](LICENSE). Ursprüngliche Karte von slipx06.
