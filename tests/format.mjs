import test from 'node:test'
import assert from 'node:assert/strict'
import { minutesToHours } from '../src/utils/duration.ts'
test('fractional durations retain locale and round before the hour boundary', () => {
	assert.equal(minutesToHours(61.1, 'ru'), '1ч 1,1мин')
	assert.equal(minutesToHours(61.1, 'en'), '1h 1.1min')
	assert.equal(minutesToHours(59.999, 'ru'), '1ч')
	assert.equal(minutesToHours(0, 'en'), '0min')
})
