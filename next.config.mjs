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
		// Static portraits use the same optimizer in dev and production.
		// Photos served by Nest explicitly use unoptimized at their call sites.
		formats: ['image/avif', 'image/webp'],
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
