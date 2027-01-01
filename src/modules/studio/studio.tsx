'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import type { Breed } from '@/api/breed/breed.api'
import type { Price } from '@/api/price/price.api'
import type { Language } from '@/i18n/types'
import { LINKS } from '@/constants/links.constants'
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
	const [visit, setVisit] = useState<Visit>()
	const [warn, setWarn] = useState(missing)
	const current = breeds.find(b => b.id === id)
	const [cat, setCat] = useState(current?.type === 'cat')
	const work = current && workFor(current)
	const term = normalize(query)
	const generalLabel = ru ? 'Общие варианты' : 'General options'
	const generalNames = ru
		? ['Декоративная собака', 'Средняя собака', 'Крупная собака', 'Кошка']
		: ['Toy dog', 'Medium dog', 'Large dog', 'Cat']
	const general = generalNames.flatMap(name => breeds.filter(b => b.name === name))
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
		[ru ? 'Собаки' : 'Dogs', specific.filter(b => b.type !== 'cat')],
		[ru ? 'Кошки' : 'Cats', specific.filter(b => b.type === 'cat')],
	] as const
	function choice(b: Breed) {
		return (
			<button key={b.id} data-breed={b.id} aria-pressed={id === b.id} onClick={() => choose(b)}>
				{b.name}
			</button>
		)
	}
	const label = ru ? 'Порода' : 'Breed'
	function choose(b?: Breed) {
		setId(b?.id)
		search('')
		setWarn(false)
		if (b) setCat(b.type === 'cat')
	}
	function switchPet(c: boolean) {
		setCat(c)
		choose(preferred(breeds, c))
	}
	function book() {
		setVisit({ mode: 'book' })
	}
	const ask = (
		<button id='missing' className='link' onClick={() => setVisit({ mode: 'ask' })}>
			{ru ? 'Не нашли породу?' : 'Breed missing?'}
		</button>
	)
	const bookButton = (
		<button className='btn' onClick={book}>
			<Icon name='paw' /> {ru ? 'Записаться' : 'Book now'}
		</button>
	)
	return (
		<>
			<Header ru={ru} book={book} />
			<main>
				<Hero ru={ru} cat={cat} swap={() => switchPet(!cat)} book={book} copy={copy} />
				<section id='price'>
					<div className='wrap'>
						<h2 className='center'>{ru ? 'Услуги и цены' : 'Services & prices'}</h2>
						<p className='subtitle'>
							{ru
								? 'Выберите породу, чтобы увидеть цены и фото до и после ухода.'
								: 'Choose a breed to see prices and before and after photos.'}
						</p>
						{warn && (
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
									<h3>{ru ? 'Кто у вас?' : 'Who’s visiting?'}</h3>
									<div id='species'>
										{['dog', 'cat'].map((pet, i) => (
											<button
												key={pet}
												data-species={pet}
												aria-pressed={cat === !!i}
												onClick={() => switchPet(!!i)}
											>
												<Icon name={pet} /> {(ru ? ['Собака', 'Кошка'] : ['Dog', 'Cat'])[i]}
											</button>
										))}
									</div>
									<label htmlFor='breed'>{label}</label>
									<div className='search'>
										<Icon name='search' />
										<input
											type='search'
											id='breed'
											placeholder={ru ? 'Начните вводить' : 'Search breeds'}
											autoComplete='off'
											value={query}
											onChange={e => search(e.target.value)}
											onKeyDown={e => {
												if (e.key === 'Enter' && found[0]) choose(found[0])
											}}
										/>
									</div>
									<div key={String(cat) + term} id='choices' role='group' aria-label={label}>
										{!term && suggested.length > 0 && (
											<div className='general' role='group' aria-label={generalLabel}>
												<strong>{generalLabel}</strong>
												{suggested.map(choice)}
											</div>
										)}
										{found.filter(b => term || !suggested.includes(b)).map(choice)}
										{!found.length && (
											<p role='status'>
												{ru ? 'Такой породы пока нет в списке.' : 'No matching breeds.'}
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
														{ru ? 'До и после ↓' : 'Before & after ↓'}
													</a>
												</div>
											</div>
											<Rates
												key={current.id}
												breed={current}
												prices={prices.filter(p => p.breedId === current.id)}
												book={text => setVisit({ mode: 'selection', text })}
											/>
										</div>
									) : (
										<p role='status' id='searchInfo'>
											{found.length
												? ru
													? 'Выберите породу из подсказок, чтобы увидеть цены.'
													: 'Choose a breed to see prices.'
												: ru
													? 'Попробуйте другое название или уточните цену в салоне.'
													: 'Try another name or ask us for a quote.'}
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
						<h2 id='workTitle'>{ru ? 'До и после' : 'Before & after'}</h2>
						{!!breeds.length && (
							<div className='choose'>
								<label htmlFor='workBreed'>{label}</label>
								<select
									id='workBreed'
									value={current?.id ?? ''}
									aria-describedby='breedHint'
									onChange={e => {
										const el = e.currentTarget,
											y = el.getBoundingClientRect().top
										flushSync(() => choose(breeds.find(b => b.id === el.value)))
										window.scrollBy({
											top: el.getBoundingClientRect().top - y,
											behavior: 'instant',
										})
									}}
								>
									{!current && (
										<option value='' disabled>
											{ru ? 'Выберите породу' : 'Choose a breed'}
										</option>
									)}
									{groups.map(([title, items]) => items.length > 0 && (
										<optgroup key={title} label={title}>
											{items.map(b => (
												<option key={b.id} value={b.id}>{b.name}</option>
											))}
										</optgroup>
									))}
								</select>
							</div>
						)}
					</div>
					{current && !failed ? (
						<Comparison key={current.id} breed={current} clear={() => search('')} />
					) : (
						<p>
							{ru
								? 'Для сравнения выберите породу с фотографиями.'
								: 'Select a breed with photos to compare.'}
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
							{ru ? 'Первый раз' : 'Your first'}
							<br />
							{ru ? 'у нас?' : 'visit?'}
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
							<p>{ru ? 'Груминг-салон для собак и кошек' : 'Grooming for dogs and cats'}</p>
						</div>
						<div>
							<h3>{ru ? 'Ждём вас' : 'Visit us'}</h3>
							<a href={LINKS.yandex.map} target='_blank' rel='noopener'>
								{copy.address} <Icon name='up' />
							</a>
							<p>{copy.hours}</p>
						</div>
						<div>
							<h3>{ru ? 'Связаться с нами' : 'Get in touch'}</h3>
							<a href={'tel:' + LINKS.foreign.phone}>+7 916 484-27-27</a>
							<p>
								<a href={LINKS.foreign.telegram} target='_blank' rel='noopener'>
									Telegram <Icon name='up' />
								</a>{' '}
								&nbsp;{' '}
								<a href={LINKS.foreign.whatsapp} target='_blank' rel='noopener'>
									WhatsApp <Icon name='up' />
								</a>
							</p>
						</div>
					</div>
					<div className='legal'>
						<span>
							© МамагруМ · {ru ? 'Иллюстрации созданы с помощью ИИ' : 'AI-generated illustrations'}
						</span>
						<Link href={ru ? '/en' : '/ru'} hrefLang={ru ? 'en' : 'ru'}>
							{ru ? 'English' : 'Русский'}
						</Link>
						<Link href={'/' + locale + '/admin'} prefetch={false}>
							{ru ? 'Сотрудникам' : 'Staff'}
						</Link>
						{children}
						<a href='#home'>{ru ? 'Наверх ↑' : 'Back to top ↑'}</a>
					</div>
				</div>
			</footer>
			{visit && <Booking visit={visit} ru={ru} close={() => setVisit(undefined)} />}
		</>
	)
}
