import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin()

/** @type {import('next').NextConfig} */
const nextConfig = {
	output: 'standalone',
	images: {
		remotePatterns: [
			{
				protocol: 'http',
				hostname: 'localhost',
				port: '8080',
				pathname: '/api/static/**',
			},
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
