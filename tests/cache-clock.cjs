// Test-only clock for forked standalone processes. The OS and Nest clocks stay untouched.
const origin = performance.timeOrigin
const now = Date.now
process.on('message', ({ seconds }) => {
	if (!Number.isInteger(seconds)) return
	Object.defineProperty(performance, 'timeOrigin', { value: origin + seconds * 1000, configurable: true })
	Date.now = () => now() + seconds * 1000
	process.send('ready')
})
