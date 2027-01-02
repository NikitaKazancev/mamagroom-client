import test from 'node:test'
import assert from 'node:assert/strict'
import { minutesToHours } from '../src/utils/duration.ts'
import { serviceBookingUrl } from '../src/constants/links.constants.ts'

test('only imported tariffs have a service-specific booking destination', () => {
	assert.equal(serviceBookingUrl('dikidi-ru-8767722'), 'https://dkd.su/544725/s/8767722')
	for (const id of ['local-123', 'demo-ru-cat', 'dikidi-ru-0', 'dikidi-ru-', 'dikidi-ru-123/4', 'dikidi-ru-42?x=3']) {
		assert.equal(serviceBookingUrl(id), undefined)
	}
})

test('fractional durations retain locale and round before the hour boundary', () => {
	assert.equal(minutesToHours(61.1, 'ru'), '1ч 1,1мин')
	assert.equal(minutesToHours(61.1, 'en'), '1h 1.1min')
	assert.equal(minutesToHours(59.999, 'ru'), '1ч')
	assert.equal(minutesToHours(0, 'en'), '0min')
})
