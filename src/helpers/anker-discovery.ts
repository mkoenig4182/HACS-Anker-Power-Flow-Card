export interface AnkerHassStateLike {
	entity_id?: string;
	state?: string;
	attributes?: Record<string, unknown>;
}

export type AnkerHassStatesLike = Record<
	string,
	AnkerHassStateLike | undefined
>;

export interface AnkerDiscoveryResult {
	entities: Record<string, string>;
	mppts: number;
	batteryEnergy?: string;
}

type SuffixRule = {
	suffix: string;
	score: number;
};

type DiscoveryRule = {
	key: string;
	suffixes: SuffixRule[];
	systemBonus?: number;
	filter?: (id: string, state: AnkerHassStateLike) => boolean;
	extraScore?: (id: string, state: AnkerHassStateLike) => number;
};

const SOLARBANK_STATUS_NAMES = new Set([
	'detection',
	'protection_charge',
	'bypass',
	'bypass_discharge',
	'discharge',
	'charge',
	'charge_bypass',
	'charge_ac',
	'charge_priority',
	'wakeup',
	'cold_wakeup',
	'fully_charged',
	'full_bypass',
	'standby',
	'unknown',
]);

const OTHER_MODE_SENSOR =
	/_(preset|active_scene|scene|phase_operating|operating|light|ac_charging|dc_charging|charge|discharge|grid|work|power|sleep|eco)_mode$/;

const INVALID_BATTERY_ENERGY =
	/(remaining|available|usable|min|max|today|daily)_battery_energy$/;

const RULES: DiscoveryRule[] = [
	{
		key: 'inverter_status_59',
		suffixes: [{ suffix: '_mode', score: 100 }],
		systemBonus: 0,
		filter: (id) => !OTHER_MODE_SENSOR.test(id) && !id.includes('_mode_'),
		extraScore: (id, state) => {
			let score = 0;
			const attrs = state.attributes ?? {};
			if (attrs['charging_status'] !== undefined) score += 200;
			const stateValue = String(state.state ?? '').toLowerCase();
			if (SOLARBANK_STATUS_NAMES.has(stateValue)) score += 80;
			const friendlyName = String(attrs['friendly_name'] ?? '').toLowerCase();
			if (friendlyName === 'mode') score += 80;
			else if (friendlyName.endsWith(' mode')) score += 20;
			if (!id.startsWith('sensor.system_')) score += 5;
			return score;
		},
	},
	{
		key: 'grid_ct_power_172',
		suffixes: [
			{ suffix: '_grid_power', score: 100 },
			{ suffix: '_grid_power_signed', score: 80 },
		],
		systemBonus: 40,
		filter: (id) => !/_grid_power_l[123]$/.test(id),
	},
	{
		key: 'inverter_power_175',
		suffixes: [
			{ suffix: '_sb_home_power', score: 100 },
			{ suffix: '_ac_home_power', score: 90 },
			{ suffix: '_ac_output_power', score: 80 },
			{ suffix: '_output_power', score: 60 },
			{ suffix: '_output_power_total', score: 50 },
		],
		systemBonus: 40,
	},
	{
		key: 'essential_power',
		suffixes: [
			{ suffix: '_home_demand', score: 100 },
			{ suffix: '_home_load_power', score: 80 },
		],
		systemBonus: 40,
	},
	{
		key: 'battery_power_190',
		suffixes: [
			{ suffix: '_sb_battery_power', score: 120 },
			{ suffix: '_battery_power', score: 80 },
			{ suffix: '_battery_power_total', score: 60 },
			{ suffix: '_battery_power_signed', score: 70 },
		],
		systemBonus: 40,
	},
	{
		key: 'battery_soc_184',
		suffixes: [
			{ suffix: '_sb_state_of_charge', score: 120 },
			{ suffix: '_state_of_charge', score: 80 },
			{ suffix: '_state_of_charge_total', score: 60 },
			{ suffix: '_main_battery_soc', score: 50 },
		],
		systemBonus: 40,
	},
	{
		key: 'pv_total',
		suffixes: [
			{ suffix: '_sb_solar_power', score: 120 },
			{ suffix: '_solar_power_total', score: 100 },
			{ suffix: '_solar_power', score: 40 },
		],
		systemBonus: 40,
	},
	{
		key: 'pv1_power_186',
		suffixes: [
			{ suffix: '_solar_pv1', score: 100 },
			{ suffix: '_pv1_power', score: 50 },
		],
		systemBonus: 20,
	},
	{
		key: 'pv2_power_187',
		suffixes: [
			{ suffix: '_solar_pv2', score: 100 },
			{ suffix: '_pv2_power', score: 50 },
		],
		systemBonus: 20,
	},
	{
		key: 'pv3_power_188',
		suffixes: [
			{ suffix: '_solar_pv3', score: 100 },
			{ suffix: '_pv3_power', score: 50 },
		],
		systemBonus: 20,
	},
	{
		key: 'pv4_power_189',
		suffixes: [
			{ suffix: '_solar_pv4', score: 100 },
			{ suffix: '_pv4_power', score: 50 },
		],
		systemBonus: 20,
	},
	{
		key: 'day_pv_energy_108',
		suffixes: [
			{ suffix: '_daily_solar_yield', score: 100 },
			{ suffix: '_daily_solar_production', score: 80 },
			{ suffix: '_daily_pv_yield', score: 60 },
		],
		systemBonus: 40,
	},
	{
		key: 'day_battery_charge_70',
		suffixes: [
			{ suffix: '_daily_charge', score: 100 },
			{ suffix: '_daily_charge_energy', score: 80 },
			{ suffix: '_daily_battery_charge', score: 70 },
		],
		systemBonus: 40,
	},
	{
		key: 'day_battery_discharge_71',
		suffixes: [
			{ suffix: '_daily_discharge', score: 100 },
			{ suffix: '_daily_discharge_energy', score: 80 },
			{ suffix: '_daily_battery_discharge', score: 70 },
		],
		systemBonus: 40,
	},
	{
		key: 'day_load_energy_84',
		suffixes: [
			{ suffix: '_daily_home_usage', score: 100 },
			{ suffix: '_daily_home_consumption', score: 80 },
			{ suffix: '_daily_load', score: 70 },
		],
		systemBonus: 40,
	},
	{
		key: 'day_grid_import_76',
		suffixes: [
			{ suffix: '_daily_grid_import', score: 100 },
			{ suffix: '_daily_import_energy', score: 80 },
			{ suffix: '_daily_grid_buy', score: 70 },
		],
		systemBonus: 40,
	},
	{
		key: 'day_grid_export_77',
		suffixes: [
			{ suffix: '_daily_grid_export', score: 100 },
			{ suffix: '_daily_solar_to_grid', score: 100 },
			{ suffix: '_daily_export_energy', score: 80 },
			{ suffix: '_daily_grid_sell', score: 70 },
		],
		systemBonus: 40,
	},
	{
		key: 'battery_energy',
		suffixes: [
			{ suffix: '_sb_battery_energy', score: 120 },
			{ suffix: '_battery_energy', score: 100 },
		],
		systemBonus: 40,
		filter: (id) => !INVALID_BATTERY_ENERGY.test(id),
	},
];

function pickEntity(
	states: AnkerHassStatesLike,
	rule: DiscoveryRule,
): string | undefined {
	let bestId: string | undefined;
	let bestScore = Number.NEGATIVE_INFINITY;
	const entries = Object.entries(states).sort(([a], [b]) => a.localeCompare(b));

	for (const [rawId, state] of entries) {
		if (!state) continue;
		const id = rawId.toLowerCase();
		if (!id.startsWith('sensor.')) continue;
		if (rule.filter && !rule.filter(id, state)) continue;

		let matchedScore = Number.NEGATIVE_INFINITY;
		for (const suffixRule of rule.suffixes) {
			if (id.endsWith(suffixRule.suffix)) {
				matchedScore = Math.max(matchedScore, suffixRule.score);
			}
		}
		if (!Number.isFinite(matchedScore)) continue;

		if (id.startsWith('sensor.system_')) {
			matchedScore += rule.systemBonus ?? 40;
		}
		if (rule.extraScore) {
			matchedScore += rule.extraScore(id, state);
		}

		if (
			matchedScore > bestScore ||
			(matchedScore === bestScore &&
				bestId !== undefined &&
				(id.length < bestId.length ||
					(id.length === bestId.length && id < bestId)))
		) {
			bestScore = matchedScore;
			bestId = rawId;
		}
	}

	return bestId;
}

export function discoverAnkerSolarbankEntities(
	states: AnkerHassStatesLike | undefined,
): AnkerDiscoveryResult {
	const entities: Record<string, string> = {};
	if (!states) {
		return { entities, mppts: 4 };
	}

	for (const rule of RULES) {
		const found = pickEntity(states, rule);
		if (found) {
			entities[rule.key] = found;
		}
	}

	const modeEntity = entities['inverter_status_59'];
	if (modeEntity) {
		entities['battery_status'] = modeEntity;
	}

	const batteryEnergy = entities['battery_energy'];
	delete entities['battery_energy'];

	let highestPv = 0;
	for (let index = 1; index <= 4; index++) {
		if (entities[`pv${index}_power_${185 + index}`]) {
			highestPv = index;
		}
	}

	return {
		entities,
		mppts: highestPv > 0 ? Math.min(highestPv, 4) : 4,
		batteryEnergy,
	};
}
