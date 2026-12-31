import 'server-only'

export async function optionalBlock<T>(name: string, operation: Promise<T>) {
	try {
		return await operation
	} catch {
		process.stderr.write('Unavailable page section ' + name + '\n')
		return null
	}
}
