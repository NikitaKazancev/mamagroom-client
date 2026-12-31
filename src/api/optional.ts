import 'server-only'

export async function optionalBlock<T>(name: string, operation: Promise<T>) {
	try {
		return await operation
	} catch {
		console.warn('Unavailable page section', name)
		return null
	}
}
