########################################
Anker Solarbank 2 Pro (ha-anker-solix)
########################################

Die Karte erkennt die Sensoren der Integration ``thomluther/ha-anker-solix``
automatisch anhand der Entity-IDs. Mit ``system_mode: anker`` (oder
``model: anker-solarbank``) werden Standardwerte für Bild, Status und die
nicht-essenzielle Last gesetzt; im Editor sind dann nur Entitäten der
Anker-Integration auswählbar. Mit ``anker_device_id`` lässt sich die
Erkennung auf ein Gerät bzw. den Geräteverbund (Site + Solarbank) eingrenzen.

Modus „Manuell“ für andere Batteriesysteme:

.. code-block:: yaml

  type: custom:anker-power-flow-card
  system_mode: manual
  cardstyle: lite
  inverter:
    model: sunsynk
  entities:
    inverter_power_175: sensor.my_inverter_power

Die folgenden Beispiele funktionieren für alle drei Varianten. Für eine
manuelle Zuordnung können die Entities unter ``entities:`` überschrieben
werden. Explizit gesetzte Werte haben immer Vorrang; ``none`` blendet einen
Sensor aus.

*********
Compact
*********

.. code-block:: yaml
  :linenos:

  type: custom:anker-power-flow-card
  system_mode: anker
  cardstyle: compact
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

*****
Lite
*****

.. code-block:: yaml
  :linenos:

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

*****
Full
*****

.. code-block:: yaml
  :linenos:

  type: custom:anker-power-flow-card
  system_mode: anker
  cardstyle: full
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

**************************
Manuelle Entities (Beispiel)
****************************

Die Entity-IDs hängen vom Geräte- bzw. Site-Namen in Home Assistant ab. Falls
die automatische Erkennung nicht greifen sollte, können die Sensoren explizit
gesetzt werden:

.. code-block:: yaml
  :linenos:

  type: custom:anker-power-flow-card
  system_mode: anker
  cardstyle: full
  show_solar: true
  show_battery: true
  show_grid: true
  inverter:
    model: anker-solarbank
  battery:
    energy: sensor.sb_solarbank_2_pro_battery_energy
    shutdown_soc: 20
    show_daily: true
  solar:
    show_daily: true
    mppts: 4
  load:
    show_daily: true
  grid:
    show_daily_buy: true
    show_daily_sell: true
    show_nonessential: true
  entities:
    inverter_status_59: sensor.sb_solarbank_2_pro_mode
    battery_status: sensor.sb_solarbank_2_pro_mode
    grid_ct_power_172: sensor.system_solarbank_grid_power
    grid_power_169: sensor.system_solarbank_grid_power
    inverter_power_175: sensor.system_solarbank_sb_home_power
    essential_power: sensor.system_solarbank_home_demand
    battery_power_190: sensor.system_solarbank_sb_battery_power
    battery_soc_184: sensor.system_solarbank_sb_state_of_charge
    pv_total: sensor.system_solarbank_sb_solar_power
    pv1_power_186: sensor.sb_solarbank_2_pro_solar_pv1
    pv2_power_187: sensor.sb_solarbank_2_pro_solar_pv2
    pv3_power_188: sensor.sb_solarbank_2_pro_solar_pv3
    pv4_power_189: sensor.sb_solarbank_2_pro_solar_pv4
    day_pv_energy_108: sensor.system_solarbank_daily_solar_yield
    day_battery_charge_70: sensor.system_solarbank_daily_charge
    day_battery_discharge_71: sensor.system_solarbank_daily_discharge
    day_load_energy_84: sensor.system_solarbank_daily_home_usage
    day_grid_import_76: sensor.system_solarbank_daily_grid_import
    day_grid_export_77: sensor.system_solarbank_daily_grid_export
    nonessential_power: none
