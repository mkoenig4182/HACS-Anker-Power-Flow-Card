import {
	InverterSettingsDto,
	InverterStatus,
} from '../dto/inverter-settings.dto';
import { InverterModel } from '../../types';
import { localize } from '../../localize/localize';

export class AnkerSolarbank extends InverterSettingsDto {
	brand = InverterModel.AnkerSolarbank;

	private static buildStatusGroups(): InverterStatus {
		return {
			charging: {
				states: [
					'charge',
					'charge_bypass',
					'charge_ac',
					'charge_priority',
					'protection_charge',
					'3',
					'03',
					'31',
					'32',
					'37',
				],
				color: 'green',
				message: localize('common.charging'),
			},
			discharging: {
				states: ['discharge', 'bypass_discharge', '2', '12'],
				color: 'red',
				message: localize('common.discharging'),
			},
			bypass: {
				states: ['bypass', 'full_bypass', 'detection', '1', '6', '0'],
				color: 'yellow',
				message: localize('common.bypass'),
			},
			fullycharged: {
				states: ['fully_charged', 'fullycharged', '5'],
				color: 'green',
				message: localize('common.fullycharged'),
			},
			standby: {
				states: ['standby', 'wakeup', 'cold_wakeup', '4', '7', '116'],
				color: 'blue',
				message: localize('common.standby'),
			},
		};
	}

	statusGroups: InverterStatus = AnkerSolarbank.buildStatusGroups();
	batteryStatusGroups: InverterStatus = AnkerSolarbank.buildStatusGroups();

	image =
		'data:image/png;base64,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';
}
