import test from 'node:test'
import assert from 'node:assert/strict'
import { breedKey } from '../src/modules/studio/preferred.ts'
import { minutesToHours } from '../src/utils/duration.ts'
import { serviceBookingUrl } from '../src/constants/links.constants.ts'

test('only a single salon service can be linked and calendar parameters are discarded', () => {
	const url = 'https://dkd.su/544725/s/8767722'
	assert.equal(serviceBookingUrl(url), url)
	assert.equal(serviceBookingUrl(url + '/?utm_source=abc'), url)
	assert.equal(serviceBookingUrl('https://dikidi.app/544725?p=3.pi-po-ss-sd&o=2&s=8767722&rl=0_0'), url)
	for (const value of [null, undefined, '', 'dikidi-ru-8767722', 'javascript:alert(1)',
		'http://dkd.su/544725/s/1', 'https://dkd.su/544724/s/1', 'https://dkd.su/544725/s/0',
		'https://dkd.su.example.com/544725/s/1', 'https://user@dkd.su/544725/s/1',
		'https://dikidi.app/544725?s=123&s=45', 'https://dikidi.ru/mamagroom?p=1.pi-po']) {
		assert.equal(serviceBookingUrl(value), undefined)
	}
})

test('fractional durations retain locale and round before the hour boundary', () => {
	assert.equal(minutesToHours(61.1, 'ru'), '1ч 1,1мин')
	assert.equal(minutesToHours(61.1, 'en'), '1h 1.1min')
	assert.equal(minutesToHours(59.999, 'ru'), '1ч')
	assert.equal(minutesToHours(0, 'en'), '0min')
})

test('imported English breed bookmarks use the same record as the API', () => {
	for (const source of ['demo', 'mg', 'dikidi']) assert.equal(breedKey(source + '-en-123'), source + '-ru-123')
	assert.equal(breedKey('new-en-123'), 'new-en-123')
})
