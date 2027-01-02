'use client'

import { Select } from '@/ui/select/select'
import Image from 'next/image'
import Link from 'next/link'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import type { Breed } from '@/api/breed/breed.api'
import type { Price } from '@/api/price/price.api'
import type { Language } from '@/i18n/types'
import { LINKS } from '@/constants/links.constants'
import { messengerNames, type MessengerLink } from '@/api/constant/messenger'
import type { Copy } from './content'
import { Header, Hero, Logo } from './hero'
import { Comparison } from './gallery'
import { workFor } from './work'
import { Booking, type Visit } from './booking'
import { preferred } from './preferred'
import { Rates } from './rates'
import { Icon, Wave } from './icon'

type Props = {
	locale: Language
	copy: Copy
	links: MessengerLink[]
	initial?: string
	breeds: Breed[]
	prices: Price[]
	faq: { question: string; answer: string }[]
	failed: boolean
	missing: boolean
	children: ReactNode
}
const normalize = (value: string) => value.toLowerCase().trim().replaceAll('ё', 'е').replace(/[\s-]+/g, '')
export function Studio({
	locale,
	copy,
	links,
	initial,
	breeds,
	prices,
	faq,
	failed,
	missing,
	children,
}: Props) {
	const ru = locale === 'ru'
	const [id, setId] = useState(initial)
	const [query, search] = useState('')
	const searchField = useRef<HTMLInputElement>(null)
	const choices = useRef<HTMLDivElement>(null)
	const [visit, setVisit] = useState<Visit>()
	const [warn, setWarn] = useState(missing)
	const current = breeds.find(b => b.id === id)
	const [cat, setCat] = useState(current?.type === 'cat')
	const work = current && workFor(current)
	const term = normalize(query)
	// Move only the inner list, never the document or the gallery above the fold.
	useLayoutEffect(() => {
		const list = choices.current
		const selected = list?.querySelector('[aria-pressed=true]')
		if (!list || !selected || (term && document.activeElement === searchField.current)) return
		const box = list.getBoundingClientRect()
		const row = selected.getBoundingClientRect()
		if (row.top < box.top) list.scrollTop += row.top - box.top - 4
		else if (row.bottom > box.bottom) list.scrollTop += row.bottom - box.bottom + 4
	}, [id, term])
	const generalLabel = copy.general
	const general = breeds
		.filter(b => b.type !== 'cat' && b.generalOrder !== null)
		.sort((a, b) => Number(a.generalOrder) - Number(b.generalOrder))
	const specific = breeds.filter(b => !general.includes(b))
	const found = [...general, ...specific].filter(
		b => (b.type === 'cat') === cat && normalize(b.name).includes(term)
	)
	if (term) {
		const rank = (b: Breed) => normalize(b.name).indexOf(term)
		found.sort((a, b) => rank(a) - rank(b))
	}
	const suggested = found.filter(b => general.includes(b))
	const groups = [
		[generalLabel, general],
		[copy.dogs, specific.filter(b => b.type !== 'cat')],
		[copy.cats, specific.filter(b => b.type === 'cat')],
	] as const
	function choice(b: Breed) {
		return (
			<button key={b.id} data-breed={b.id} aria-pressed={id === b.id} onClick={() => choose(b)}>
				{b.name}
			</button>
		)
	}
	const label = copy.breed
	function choose(b?: Breed) {
		setId(b?.id)
		if (!b || !found.includes(b)) search('')
		setWarn(false)
		if (b) setCat(b.type === 'cat')
	}
	function switchPet(c: boolean) {
		if (c === cat) return
		setCat(c)
		choose(preferred(breeds, c))
	}
	function book() {
		setVisit({ mode: 'book' })
	}
	const ask = (
		<button id='missing' className='link' onClick={() => setVisit({ mode: 'ask' })}>
			{copy.missing}
		</button>
	)
	const bookButton = (
		<button className='btn' onClick={book}>
			<Icon name='paw' /> {copy.book}
		</button>
	)
	return (
		<>
			<Header copy={copy} breed={current?.id} ru={ru} book={book} />
			<main>
				<Hero ru={ru} cat={cat} swap={() => switchPet(!cat)} book={book} copy={copy} />
				<section id='price'>
					<div className='wrap'>
						<h2 className='center'>{copy.pricesTitle}</h2>
						<p className='subtitle'>
							{copy.pricesIntro}
						</p>
						{warn && !failed && (
							<p role='status' className='center'>
								{ru
									? 'Этой породы больше нет в каталоге. Выберите другую.'
									: 'This breed is no longer listed. Please choose another.'}
							</p>
						)}
						{failed ? (
							<p className='center' role='status' data-catalog-error>
								{ru ? 'Прайс временно недоступен. ' : 'Price list unavailable. '}
								<button onClick={() => location.reload()} className='link'>
									{ru ? 'Повторить' : 'Retry'}
								</button>
							</p>
						) : (
							<div className='finder'>
								<aside>
									<h3>{copy.who}</h3>
									<div id='species'>
										{['dog', 'cat'].map((pet, i) => (
											<button
												key={pet}
												data-species={pet}
												aria-pressed={cat === !!i}
												onClick={() => switchPet(!!i)}
											>
												<Icon name={pet} /> {[copy.dog, copy.cat][i]}
											</button>
										))}
									</div>
									<label htmlFor='breed'>{label}</label>
									<div className='search'>
										<Icon name='search' />
										<input
											ref={searchField}
											type='search'
											id='breed'
											placeholder={copy.search}
											autoComplete='off'
											value={query}
											onChange={e => search(e.target.value)}
											onKeyDown={e => {
												if (e.nativeEvent.isComposing) return
												if (e.key === 'Escape') search('')
												if (e.key === 'Enter' && found[0]) choose(found[0])
											}}
										/>
										{query && (
											<button type='button' className='clear-breed'
												aria-label={ru ? 'Очистить поиск породы' : 'Clear breed search'}
												onClick={() => {
													search('')
													searchField.current?.focus({ preventScroll: true })
												}}>
												<Icon name='cross' />
											</button>
										)}
									</div>
									<div ref={choices} key={String(cat) + term} id='choices' role='group' aria-label={label}>
										{!term && suggested.length > 0 && (
											<div className='general' role='group' aria-label={generalLabel}>
												<strong>{generalLabel}</strong>
												{suggested.map(choice)}
											</div>
										)}
										{found.filter(b => term || !suggested.includes(b)).map(choice)}
										{!found.length && (
											<p role='status'>
												{copy.noMatch}
											</p>
										)}
									</div>
									{ask}
								</aside>
								<article className='rates'>
									{current && found.includes(current) ? (
										<div id='matching'>
											<div id='picked' tabIndex={-1}>
												{work && (
													<Image unoptimized src={work.after} alt='' width={76} height={76} />
												)}
												<div>
													<h3>{current.name}</h3>
													<a href='#works' id='seeWork'>
														{copy.linkGallery}
													</a>
												</div>
											</div>
											<Rates
												copy={copy}
												key={current.id}
												breed={current}
												prices={prices.filter(p => p.breedId === current.id)}
												book={(bookingUrl, text) => setVisit({ mode: 'selection', bookingUrl, text })}
											/>
										</div>
									) : (
										<p role='status' id='searchInfo'>
											{found.length
												? copy.chooseSuggestion
												: copy.tryAgain}
										</p>
									)}
								</article>
							</div>
						)}
					</div>
					<Wave />
				</section>
				<section id='works' className='wrap work' aria-labelledby='workTitle'>
					<div className='work-head'>
						<h2 id='workTitle'>{copy.galleryTitle}</h2>
						{!!breeds.length && (
							<div className='choose'>
								<Select id='workBreed' title={label} value={current?.id ?? null} hint={current && !failed ? 'breedHint' : undefined}
									empty={copy.chooseBreed}
									options={groups.flatMap(([group, items]) =>
										items.map(b => ({ group, name: b.name, value: b.id })))}
									onChange={(value, el) => {
										const y = el.getBoundingClientRect().top
										flushSync(() => choose(breeds.find(b => b.id === value)))
										window.scrollBy({
											top: el.getBoundingClientRect().top - y,
											behavior: 'instant',
										})
									}}
								/>
							</div>
						)}
					</div>
					{current ? (
						<Comparison ratesUnavailable={failed} copy={copy} key={current.id} breed={current}
							clear={() => { if (!found.includes(current)) search('') }} />
					) : (
						<p>
							{failed ? (ru ? 'Галерея временно недоступна.' : 'Gallery temporarily unavailable.') : copy.pickPhotos}
						</p>
					)}
				</section>
				<section id='care'>
					<Wave />
					<div className='wrap salon'>
						<div>
							<h2>{copy.visitTitle}</h2>
							{copy.visit.split(/\n\s*\n/).map((text, i) => (
								<p key={i}>{text}</p>
							))}
						</div>
						<Image
							unoptimized
							src='/studio/care.webp'
							alt={ru ? 'Пёс в руках мастера' : 'Dog with a groomer'}
							width={620}
							height={620}
						/>
					</div>
					<Wave />
				</section>
				<section id='faq' className='wrap split faq'>
					<div>
						<h2>
							{copy.faqStart}{' '}
							<br />
							{copy.faqEnd}
						</h2>
						{bookButton}
					</div>
					<div>
						{faq.map(({ question, answer }, i) => (
							<details key={i} open={!i}>
								<summary>
									{question}
									<Icon name='chev' />
								</summary>
								<p>{answer}</p>
							</details>
						))}
					</div>
				</section>
			</main>
			<footer id='contacts'>
				<Wave />
				<div className='wrap'>
					<div className='foot'>
						<div>
							<Logo light />
							<p>{copy.tagline}</p>
						</div>
						<div>
							<h3>{copy.welcome}</h3>
							<a href={LINKS.yandex.map} target='_blank' rel='noopener'>
								{copy.address} <Icon name='up' />
							</a>
							<p>{copy.hours}</p>
						</div>
						<div>
							<h3>{copy.contactTitle}</h3>
							<a href={'tel:' + LINKS.foreign.phone}>+7 916 484-27-27</a>
							{!!links.length && <p className='messengers'>
								{links.map(({ name, value }) => (
									<a key={name} data-messenger={name} href={value} target='_blank' rel='noopener noreferrer'>
										{messengerNames[name]} <Icon name='up' />
									</a>
								))}
							</p>}
						</div>
					</div>
					<div className='legal'>
						<span>© МамагруМ</span>
						<Link href={'/' + locale + '/admin'} prefetch={false}>
							{copy.staff}
						</Link>
						{children}
						<a href='#home'>{copy.top}</a>
					</div>
				</div>
			</footer>
			{visit && <Booking copy={copy} links={links} visit={visit} ru={ru} close={() => setVisit(undefined)} />}
		</>
	)
}
