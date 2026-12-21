import {
	discoverAnkerSolarbankEntities,
	type AnkerDiscoveryResult,
	type AnkerHassStatesLike,
} from './anker-discovery';

export interface AnkerEntityRegistryEntryLike {
	entity_id?: string;
	device_id?: string | null;
	platform?: string | null;
	config_entry_id?: string | null;
}

export interface AnkerDeviceRegistryEntryLike {
	id?: string;
	name?: string | null;
	name_by_user?: string | null;
	model?: string | null;
	manufacturer?: string | null;
	config_entries?: string[];
	config_entry_id?: string | null;
	identifiers?: Array<[string, string]>;
}

export interface AnkerRegistryHassLike {
	states?: AnkerHassStatesLike;
	entities?: Record<string, AnkerEntityRegistryEntryLike> | null;
	devices?: Record<string, AnkerDeviceRegistryEntryLike> | null;
}

export interface AnkerDeviceOption {
	value: string;
	label: string;
}

const ANKER_PLATFORM_PATTERN = /anker/i;

function asRecord<T>(value: unknown): Record<string, T> {
	if (!value || typeof value !== 'object' || Array.isArray(value)) {
		return {};
	}
	return value as Record<string, T>;
}

function getDeviceEntries(
	hass: AnkerRegistryHassLike | undefined,
): Record<string, AnkerDeviceRegistryEntryLike> {
	return asRecord<AnkerDeviceRegistryEntryLike>(hass?.devices);
}

function getEntityEntries(
	hass: AnkerRegistryHassLike | undefined,
): Record<string, AnkerEntityRegistryEntryLike> {
	return asRecord<AnkerEntityRegistryEntryLike>(hass?.entities);
}

function getDeviceConfigEntries(
	device: AnkerDeviceRegistryEntryLike | undefined,
): string[] {
	if (!device) return [];
	const entries = new Set<string>();
	if (Array.isArray(device.config_entries)) {
		for (const entry of device.config_entries) {
			if (typeof entry === 'string' && entry) entries.add(entry);
		}
	}
	if (typeof device.config_entry_id === 'string' && device.config_entry_id) {
		entries.add(device.config_entry_id);
	}
	return Array.from(entries);
}

function isAnkerPlatform(platform: string | null | undefined): boolean {
	return typeof platform === 'string' && ANKER_PLATFORM_PATTERN.test(platform);
}

function isAnkerNamedDevice(device: AnkerDeviceRegistryEntryLike): boolean {
	if (
		typeof device.manufacturer === 'string' &&
		ANKER_PLATFORM_PATTERN.test(device.manufacturer)
	) {
		return true;
	}
	if (
		typeof device.model === 'string' &&
		ANKER_PLATFORM_PATTERN.test(device.model)
	) {
		return true;
	}
	if (Array.isArray(device.identifiers)) {
		for (const identifier of device.identifiers) {
			if (
				Array.isArray(identifier) &&
				identifier.some(
					(part) =>
						typeof part === 'string' && ANKER_PLATFORM_PATTERN.test(part),
				)
			) {
				return true;
			}
		}
	}
	return false;
}

function hasAnkerEntities(
	deviceId: string,
	entityEntries: Record<string, AnkerEntityRegistryEntryLike>,
): boolean {
	for (const entry of Object.values(entityEntries)) {
		if (
			entry &&
			entry.device_id === deviceId &&
			isAnkerPlatform(entry.platform)
		) {
			return true;
		}
	}
	return false;
}

function expandDeviceGroupByConfigEntry(
	seedIds: Iterable<string>,
	deviceEntries: Record<string, AnkerDeviceRegistryEntryLike>,
): Set<string> {
	const group = new Set<string>(seedIds);
	const configEntries = new Set<string>();
	for (const id of group) {
		for (const entry of getDeviceConfigEntries(deviceEntries[id])) {
			configEntries.add(entry);
		}
	}
	if (configEntries.size === 0) return group;

	for (const [id, device] of Object.entries(deviceEntries)) {
		if (group.has(id)) continue;
		const entries = getDeviceConfigEntries(device);
		if (entries.some((entry) => configEntries.has(entry))) {
			group.add(id);
		}
	}
	return group;
}

function deviceDisplayName(
	deviceId: string,
	device: AnkerDeviceRegistryEntryLike | undefined,
): string {
	if (!device) return deviceId;
	const explicit = device.name_by_user || device.name;
	if (typeof explicit === 'string' && explicit.trim()) return explicit.trim();
	const parts = [device.manufacturer, device.model]
		.filter((part): part is string => typeof part === 'string' && !!part.trim())
		.map((part) => part.trim());
	if (parts.length > 0) return parts.join(' ');
	return deviceId;
}

/**
 * Entity IDs that belong to the selected device and all devices sharing the
 * same config entry (e.g. Anker site/system device + Solarbank device).
 * Returns null when the HA device/entity registries are not available.
 */
export function getAnkerDeviceEntityIds(
	hass: AnkerRegistryHassLike | undefined,
	deviceId: string | null | undefined,
): Set<string> | null {
	if (!hass || !deviceId) return null;
	const deviceEntries = getDeviceEntries(hass);
	const entityEntries = getEntityEntries(hass);
	if (
		Object.keys(deviceEntries).length === 0 ||
		Object.keys(entityEntries).length === 0
	) {
		return null;
	}
	if (!deviceEntries[deviceId]) return null;

	const groupIds = expandDeviceGroupByConfigEntry([deviceId], deviceEntries);
	const entityIds = new Set<string>();
	for (const [entityId, entry] of Object.entries(entityEntries)) {
		if (!entry) continue;
		const entryDeviceId = entry.device_id ?? undefined;
		if (entryDeviceId && groupIds.has(entryDeviceId)) {
			entityIds.add(entityId);
		}
	}
	return entityIds;
}

/**
 * Returns hass.states filtered to the selected device group, or undefined
 * when the device registries are not available / the device has no states.
 */
export function getAnkerDeviceStates(
	hass: AnkerRegistryHassLike | undefined,
	deviceId: string | null | undefined,
): AnkerHassStatesLike | undefined {
	const states = hass?.states;
	if (!states) return undefined;
	const entityIds = getAnkerDeviceEntityIds(hass, deviceId);
	if (!entityIds || entityIds.size === 0) return undefined;
	const filtered: AnkerHassStatesLike = {};
	let count = 0;
	for (const entityId of entityIds) {
		const state = states[entityId];
		if (state) {
			filtered[entityId] = state;
			count++;
		}
	}
	return count > 0 ? filtered : undefined;
}

export function discoverAnkerEntitiesForDevice(
	hass: AnkerRegistryHassLike | undefined,
	deviceId: string | null | undefined,
): AnkerDiscoveryResult | undefined {
	const states = getAnkerDeviceStates(hass, deviceId);
	if (!states) return undefined;
	return discoverAnkerSolarbankEntities(states);
}

/**
 * Devices offered in the card editor. Prefers devices linked to the Anker
 * integration (platform/manufacturer/identifier) and includes sibling devices
 * of the same config entry. Falls back to all devices when no Anker marker is
 * found.
 */
export function getAnkerDeviceOptions(
	hass: AnkerRegistryHassLike | undefined,
): AnkerDeviceOption[] {
	const deviceEntries = getDeviceEntries(hass);
	const deviceIds = Object.keys(deviceEntries);
	if (deviceIds.length === 0) return [];
	const entityEntries = getEntityEntries(hass);

	const ankerIds = new Set<string>();
	for (const [entityId, entry] of Object.entries(entityEntries)) {
		if (!entry || !isAnkerPlatform(entry.platform)) continue;
		const deviceId = entry.device_id ?? undefined;
		if (deviceId && deviceEntries[deviceId]) {
			ankerIds.add(deviceId);
		} else if (!deviceId && entityId) {
			// Entity without device is not selectable; ignore here.
		}
	}
	for (const [id, device] of Object.entries(deviceEntries)) {
		if (isAnkerNamedDevice(device) || hasAnkerEntities(id, entityEntries)) {
			ankerIds.add(id);
		}
	}

	let candidateIds: string[];
	if (ankerIds.size > 0) {
		const group = expandDeviceGroupByConfigEntry(ankerIds, deviceEntries);
		candidateIds = Array.from(group);
	} else {
		const withEntities = new Set<string>();
		for (const entry of Object.values(entityEntries)) {
			if (entry?.device_id && deviceEntries[entry.device_id]) {
				withEntities.add(entry.device_id);
			}
		}
		candidateIds =
			withEntities.size > 0 ? Array.from(withEntities) : deviceIds.slice();
	}

	const options = candidateIds.map((id) => ({
		value: id,
		label: deviceDisplayName(id, deviceEntries[id]),
	}));
	options.sort((a, b) =>
		a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }),
	);

	// Disambiguate duplicate labels
	const counts = new Map<string, number>();
	for (const option of options) {
		counts.set(option.label, (counts.get(option.label) ?? 0) + 1);
	}
	return options.map((option) =>
		(counts.get(option.label) ?? 0) > 1
			? { ...option, label: `${option.label} (${option.value.slice(0, 8)})` }
			: option,
	);
}

/**
 * Entity IDs offered for entity pickers in Anker system mode. Prefers the
 * selected device group, otherwise all entities provided by the Anker
 * integration (platform). Returns an empty list when no registries exist.
 */
export function getAnkerEntityIds(
	hass: AnkerRegistryHassLike | undefined,
	deviceId?: string | null,
): string[] {
	if (!hass) return [];
	if (deviceId) {
		const deviceEntities = getAnkerDeviceEntityIds(hass, deviceId);
		if (deviceEntities && deviceEntities.size > 0) {
			return Array.from(deviceEntities).sort((a, b) => a.localeCompare(b));
		}
	}
	const entries = getEntityEntries(hass);
	return Object.entries(entries)
		.filter(([, entry]) => entry && isAnkerPlatform(entry.platform))
		.map(([entityId]) => entityId)
		.sort((a, b) => a.localeCompare(b));
}
