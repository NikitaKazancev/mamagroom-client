import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin()

/** @type {import('next').NextConfig} */
const nextConfig = {
	// Keep the repository's own AGENTS.md stable across dev runs.
	agentRules: false,
	experimental: { agentUpgrade: false },
	devIndicators: false,
	output: 'standalone',
	images: {
		// Local Nest serves images over loopback during development.
		unoptimized: process.env.NODE_ENV === 'development' ||
			process.env.NEXT_PUBLIC_API === 'http://localhost:8080/api',
		remotePatterns: [
			{
				protocol: 'https',
				hostname: 'mamagroom.ru',
				port: '',
				pathname: '/api/static/**',
			},
		],
	},
}

export default withNextIntl(nextConfig)
