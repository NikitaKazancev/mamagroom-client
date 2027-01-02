import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState, useRef, type CSSProperties, type MouseEvent } from 'react'
import { Icon, Wave } from './icon'
import { LINKS } from '@/constants/links.constants'
import type { Copy } from './content'

export function Logo({ light = false }: { light?: boolean }) {
	return (
		<a className='logo' href='#home'>
			<Image
				unoptimized
				src={'/logos/logo-row-' + (light ? 'light' : 'dark') + '.png'}
				width={250}
				height={74}
				alt='МамагруМ'
			/>
		</a>
	)
}
export function Phone() {
	return (
		<a className='phone' href={'tel:' + LINKS.foreign.phone}>
			<Icon name='phone' />
			+7 916 484-27-27
		</a>
	)
}

function Pet({ cat: requestedCat, swap, ru, copy }: { copy: Copy; cat: boolean; swap: () => void; ru: boolean }) {
	// Keep both responsive images mounted. A slow swap must not blank the stage.
	const [loaded, setLoaded] = useState({ dog: false, cat: false })
	const [failed, setFailed] = useState({ dog: false, cat: false })
	const waiting = requestedCat ? !loaded.cat && loaded.dog : !loaded.dog && loaded.cat
	const cat = waiting ? !requestedCat : requestedCat
	const [pet, setPet] = useState<{ cat: boolean; n: number; x: number; y: number }>()
	if (pet && pet.cat !== cat) setPet(undefined)
	const count = useRef({ cat, n: 0 })
	useEffect(() => {
		if (pet) {
			const id = setTimeout(() => setPet(undefined), 2600)
			return () => clearTimeout(id)
		}
	}, [pet])
	function stroke(e: MouseEvent<HTMLButtonElement>) {
		const box = e.currentTarget.parentElement!.getBoundingClientRect()
		if (count.current.cat !== cat) count.current = { cat, n: 0 }
		setPet({
			cat,
			n: count.current.n++,
			x: e.detail ? e.clientX - box.left : box.width / 2,
			y: e.detail ? e.clientY - box.top : box.height / 2,
		})
	}
	const words = cat
		? [copy.catOne, copy.catTwo, copy.catThree]
		: [copy.dogOne, copy.dogTwo, copy.dogThree]
	const message = pet
		? words[pet.n % 3]
		: cat
			? copy.catHello
			: copy.dogHello
	return (
		<div className={'stage' + (cat ? ' cat' : '')}>
			<svg className='flower' viewBox='0 0 600 560' aria-hidden='true'>
				<path
					fill='currentColor'
					d='M75 186C62 80 183 3 293 60C411 -19 555 94 515 193C628 252 594 432 488 436C437 569 249 587 208 502C84 537 -31 421 35 314C10 276 12 226 75 186Z'
				/>
			</svg>
			<svg className='rays' viewBox='0 0 85 80' aria-hidden='true'>
				<path
					d='M14 49 1 37M30 33 19 7M51 31 51 9'
					stroke='currentColor'
					fill='none'
					strokeWidth='6'
					strokeLinecap='round'
				/>
			</svg>
			<button
				id='pet'
				aria-label={
					cat
						? ru
							? 'Погладить Пломбира'
							: 'Pet the cat'
						: ru
							? 'Погладить Персика'
							: 'Pet the dog'
				}
				onClick={stroke}
			>
				<span className='portrait'>
					{(['dog', 'cat'] as const).map(kind => {
						const isCat = kind === 'cat'
						const active = cat === isCat
						// Retry a failed background request when that portrait is requested.
						const retry = failed[kind] && requestedCat === isCat
						return (
							<Image
								key={retry ? kind + '-retry' : kind}
								id={active ? 'portrait' : undefined}
								data-portrait={kind}
								aria-hidden={!active}
								sizes='(max-width: 760px) 78vw, (max-width: 1300px) 42vw, 550px'
								src={'/studio/' + kind + '.webp'}
								width={1254}
								height={1254}
								loading='eager'
								fetchPriority={requestedCat === isCat ? 'high' : 'low'}
								onError={() => setFailed(prev => prev[kind] ? prev : { ...prev, [kind]: true })}
								onLoad={() => setLoaded(prev => prev[kind] ? prev : { ...prev, [kind]: true })}
								alt={isCat ? (ru ? 'Котик Пломбир' : 'Plombir the cat') : (ru ? 'Мальтипу Персик' : 'Peach the Maltipoo')}
							/>
						)
					})}
					<Image
						className='blink'
						data-stroked={!!pet}
						src={cat ? '/studio/cat-blink.webp' : '/studio/dog-blink.webp'}
						unoptimized
						width={660}
						height={480}
						fetchPriority='low'
						alt=''
					/>
				</span>
			</button>
			<div className='note'>
				<span id='bubble' aria-live='polite'>
					{message}
				</span>
				<svg viewBox='0 0 86 64' aria-hidden='true'>
					<path
						d='M80 5C87 29 53 56 43 33 37 10 74 31 46 49Q30 60 6 48m11-6L4 48l8 13'
						fill='none'
						stroke='currentColor'
						strokeWidth='3.6'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
				</svg>
			</div>
			<button id='swap' aria-busy={waiting && !(requestedCat ? failed.cat : failed.dog)} onClick={swap}>
				<Image src={requestedCat ? '/studio/dog.webp' : '/studio/cat.webp'} width={42} height={42} alt='' />
				<span>
					{requestedCat ? copy.callDog : copy.callCat}
				</span>
				<Icon name='arrow' />
			</button>
			{pet &&
				[-83, 30, -12, 71, -48, 55].map((dx, i) => (
					<svg
						aria-hidden='true'
						key={pet.n + '-' + i}
						viewBox='0 0 24 24'
						className='i burst'
						style={
							{
								left: pet.x,
								top: pet.y,
								'--dx': dx + 'px',
								'--angle': dx / 3 + 'deg',
								fontSize: 12 + i * 2,
								animationDelay: i * 35 + 'ms',
								opacity: 0,
							} as CSSProperties
						}
					>
						<use href='#i-heart' />
					</svg>
				))}
		</div>
	)
}

export function Header({ ru, book, breed, copy }: { copy: Copy; breed?: string; ru: boolean; book: () => void }) {
	const [open, setOpen] = useState(false)
	const nav = useRef<HTMLElement>(null),
		burger = useRef<HTMLButtonElement>(null)
	useEffect(() => {
		if (!open) return
		nav.current?.querySelector('a')?.focus()
		function outside(e: Event) {
			if (!e.composedPath().includes(burger.current!) && !e.composedPath().includes(nav.current!))
				setOpen(false)
		}
		function escape(e: KeyboardEvent) {
			if (e.key === 'Escape') {
				setOpen(false)
				burger.current?.focus()
			}
		}
		document.addEventListener('keydown', escape)
		document.addEventListener('focusin', outside)
		document.addEventListener('click', outside)
		return () => {
			document.removeEventListener('keydown', escape)
			document.removeEventListener('focusin', outside)
			document.removeEventListener('click', outside)
		}
	}, [open])
	return (
		<header>
			<div className='wrap bar'>
				<Logo />
				<nav id='nav' ref={nav} className={open ? 'open' : ''}>
					{['price', 'works', 'care', 'contacts'].map((id, i) => (
						<a key={id} href={'#' + id} onClick={() => setOpen(false)}>
							{
								[copy.navPrices, copy.navGallery, copy.navAbout, copy.navContacts][i]
							}
						</a>
					))}
				</nav>
				<Phone />
				<button className='btn small' onClick={book}>
					{copy.book} <Icon name='up' />
				</button>
				<Link
					className='language'
					href={(ru ? '/en' : '/ru') + (breed ? '?breed=' + encodeURIComponent(breed) : '')}
					hrefLang={ru ? 'en' : 'ru'}
					lang={ru ? 'en' : 'ru'}
					aria-label={ru ? 'EN · English' : 'RU · Русский'}
				>
					{ru ? 'EN' : 'RU'}
				</Link>
				<button
					id='burger'
					aria-controls='nav'
					aria-expanded={open}
					aria-label={ru ? 'Меню' : 'Menu'}
					ref={burger}
					onClick={() => setOpen(!open)}
				>
					<Icon name={open ? 'cross' : 'menu'} />
				</button>
			</div>
		</header>
	)
}

export function Hero({
	ru,
	book,
	cat,
	swap,
	copy,
}: {
	ru: boolean
	book: () => void
	cat: boolean
	swap: () => void
	copy: Copy
}) {
	return (
		<section className='hero'>
			<div className='wrap intro'>
				<div className='copy'>
					<a className='location' href='#contacts'>
						<Icon name='pin' /> {copy.address}
					</a>
					<h1>
						<b className='hero-heading'>
							{copy.title}
							<svg className='love' aria-hidden='true' viewBox='0 0 97 88'>
								<path
									d='M48 77C45 63-4 32 12 15 25 0 45 25 48 36 55 14 74-1 86 13 99 30 70 56 48 77Z'
									fill='none'
									stroke='currentColor'
									strokeWidth='6'
									strokeLinejoin='round'
									strokeLinecap='round'
								/>
							</svg>
						</b>
						<br />
						<span>
							{copy.accent}
							<svg
								className='underline'
								aria-hidden='true'
								viewBox='0 0 407 27'
								preserveAspectRatio='none'
							>
								<path
									d='M6 19Q148-3 399 14M93 23Q190 10 303 19'
									fill='none'
									stroke='#bd5969'
									strokeWidth='5'
									strokeLinecap='round'
								/>
							</svg>
						</span>
					</h1>
					<p>{copy.intro}</p>
					<div className='actions'>
						<button className='btn' onClick={book}>
							<Icon name='paw' /> {copy.book}
						</button>
						<a className='btn outline' href='#price'>
							{copy.seePrices} <Icon name='down' />
						</a>
					</div>
				</div>
				<Pet copy={copy} cat={cat} ru={ru} swap={swap} />
			</div>
			<Wave />
		</section>
	)
}
