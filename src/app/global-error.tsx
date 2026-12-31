'use client'

// The site layout and its translation provider may both be unavailable here.
export default function GlobalError() {
	const en = typeof window !== 'undefined' && window.location.pathname.split('/')[1] === 'en'
	return (
		<html lang={en ? 'en' : 'ru'}>
			<body style={{ fontFamily: 'system-ui', textAlign: 'center', padding: '15vh 1rem' }}>
				<main role='alert'>
					<h1>{en ? 'The site is temporarily unavailable' : 'Сайт временно недоступен'}</h1>
					<button onClick={() => window.location.reload()}>
						{en ? 'Try again' : 'Попробовать снова'}
					</button>
				</main>
			</body>
		</html>
	)
}
