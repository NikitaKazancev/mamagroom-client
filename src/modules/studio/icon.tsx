export function Symbols() {
	return (
		<svg style={{ position: 'absolute', width: 0, height: 0 }} aria-hidden='true'>
			<defs>
				<symbol id='i-paw' viewBox='0 0 24 24'>
					<g fill='currentColor' stroke='none'>
						<ellipse cx='4.1' cy='10' rx='2.45' ry='3.25' transform='rotate(-23 4 10)' />
						<ellipse cx='9.1' cy='5.6' rx='2.45' ry='3.4' transform='rotate(-10 9 5)' />
						<ellipse cx='15.3' cy='5.6' rx='2.45' ry='3.4' transform='rotate(10 15 5)' />
						<ellipse cx='20.1' cy='10' rx='2.45' ry='3.25' transform='rotate(25 20 10)' />
						<path d='M12 10c-3.1 0-4.1 3.2-6 5.3-3.6 4.2-.3 8 3.2 6.5 2-.86 3.6-.86 5.6 0 3.5 1.5 6.8-2.3 3.2-6.5C16.1 13.2 15.1 10 12 10' />
					</g>
				</symbol>
				<symbol id='i-up' viewBox='0 0 24 24'>
					<path d='M5 19 19 5M6 5h13v13' />
				</symbol>
				<symbol id='i-arrow' viewBox='0 0 24 24'>
					<path d='M3 12h17m-7-7 7 7-7 7' />
				</symbol>
				<symbol id='i-down' viewBox='0 0 24 24'>
					<path d='M12 3v17m-7-7 7 7 7-7' />
				</symbol>
				<symbol id='i-chev' viewBox='0 0 24 24'>
					<path d='m6 9 6 6 6-6' />
				</symbol>
				<symbol id='i-pin' viewBox='0 0 24 24'>
					<path d='M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z' />
					<circle cx='12' cy='10' r='2.8' />
				</symbol>
				<symbol id='i-phone' viewBox='0 0 24 24'>
					<path d='M6 2 3 3Q1 4 3 10t11 11q6 2 7-1l1-3q0-1-2-2l-3-1q-1-.5-2 .5l-1.6 1.4q-3.6-1.5-6-6L9 8q1-1 0-2L7 2Z' />
				</symbol>
				<symbol id='i-time' viewBox='0 0 24 24'>
					<circle cx='12' cy='12' r='9' />
					<path d='M12 6v6l4 2' />
				</symbol>
				<symbol id='i-search' viewBox='0 0 24 24'>
					<circle cx='10' cy='10' r='7' />
					<path d='m15 15 6 6' />
				</symbol>
				<symbol id='i-menu' viewBox='0 0 24 24'>
					<path d='M3 8h18M3 16h18' />
				</symbol>
				<symbol id='i-cross' viewBox='0 0 24 24'>
					<path d='M5 5l14 14m0-14L5 19' />
				</symbol>
				<symbol id='i-compare' viewBox='0 0 24 24'>
					<path d='m8 8-4 4 4 4m8-8 4 4-4 4' />
				</symbol>
				<symbol id='i-star' viewBox='0 0 24 24'>
					<path
						fill='currentColor'
						stroke='none'
						d='M12 0C14.3 9 14.8 9.4 24 12c-9 2.4-9.6 3.1-12 12C9.4 15 9 14.4 0 12 9 9.5 9.6 9 12 0'
					/>
				</symbol>
				<symbol id='i-heart' viewBox='0 0 24 24'>
					<path d='M12 21C9 18 2 13.5 2 8c0-5.8 7.3-7.3 10-1.6C15 .8 22 2 22 8c0 5.5-7 10-10 13Z' />
				</symbol>
				<symbol id='i-copy' viewBox='0 0 24 24'>
					<rect x='8' y='8' width='13' height='13' rx='3' />
					<path d='M15 5V4q0-2-3-2H5Q2 2 2 5v8q0 3 3 3' />
				</symbol>
				<symbol id='i-dog' viewBox='0 0 24 24'>
					<path d='M7 5q5-3 10 0 7 0 6 8-1 3-4 0 0 8-7 8t-7-8q-4 3-4-1Q1 5 7 5ZM7 5l-2 8M17 5l2 8M9 11v1m6-1v1m-4 3h2l-1 1z' />
				</symbol>
				<symbol id='i-cat' viewBox='0 0 24 24'>
					<path d='m3 10 .4-7Q6 3 9 6q3-1 6 0l5.5-3 .5 7q3 10-9 11T3 10ZM8 11v1m8-1v1m-5 3h2l-1 1zm-6 0-4-1m18 1 4-1' />
				</symbol>
			</defs>
		</svg>
	)
}
export function Icon({ name }: { name: string }) {
	return (
		<svg aria-hidden='true' className='i' viewBox='0 0 24 24'>
			<use href={'#i-' + name} />
		</svg>
	)
}
export function Wave() {
	return (
		<svg viewBox='0 0 1440 96' className='wave' preserveAspectRatio='none' aria-hidden='true'>
			<path fill='currentColor' d='M0 56Q116 2 260 40T560 45T860 34T1150 41T1440 26V96H0Z' />
		</svg>
	)
}
