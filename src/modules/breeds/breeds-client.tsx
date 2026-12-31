'use client'

import type { Procedure } from '@/api/procedure/procedure.api'
import { SettingsProcedure } from '@/components/settings/procedure/procedure-link'
import { useMyContext } from '@/context/my-context'
import { Breed } from '@/api/breed/breed.api'
import { SettingsBreedForm } from '@/components/settings/breeds/breeds-form'
import { SettingsBreed } from '@/components/settings/breeds/breeds-link'
import { SettingsProcedureForm } from '@/components/settings/procedure/procedure-form'
import { breedPath } from '@/i18n/public-routes'
import { Link } from '@/i18n/routing'
import { Input } from '@/ui/input/input'
import classNames from 'classnames'
import { useMemo, useState } from 'react'
import { AddItem } from '../settings/add/add-item'
import styles from './breeds.module.scss'

const getBreedsByFirstLetter = (breeds: Breed[]) => {
	const res: Map<string, Breed[]> = new Map()

	for (const breed of breeds) {
		const firstLetter = breed.name.slice(0, 1)
		if (!res.has(firstLetter)) {
			res.set(firstLetter, [])
		}
		res.get(firstLetter)?.push(breed)
	}

	return res
}

const getFirstLetters = (breeds: Breed[]) => {
	const res: string[] = []

	for (const breed of breeds) {
		const firstLetter = breed.name.slice(0, 1)
		if (!res.includes(firstLetter)) {
			res.push(firstLetter)
		}
	}

	return res
}

type Props = {
	breeds: Breed[]
	procedures: Procedure[]
	type: 'dogs' | 'cats'
	translations: {
		smallDog: string
		mediumDog: string
		bigDog: string
		searchPlaceholder: string
		search: string
	}
}

export const BreedsClient = ({
	breeds,
	type,
	translations,
	procedures,
}: Props) => {
	const { roles, language } = useMyContext()
	const [search, setSearch] = useState('')
	const [filterType, setFilterType] = useState('')

	const filteredBreeds = useMemo(() => {
		return breeds.filter(
			breed =>
				breed.name.toLowerCase().includes(search.toLowerCase()) &&
				(filterType ? breed.type === filterType : true)
		)
	}, [search, filterType, breeds])

	const firstLetters = useMemo(
		() => getFirstLetters(filteredBreeds).sort(),
		[filteredBreeds]
	)
	const breedsByFirstLetter = useMemo(
		() => getBreedsByFirstLetter(filteredBreeds),
		[filteredBreeds]
	)

	const onSearch = (e: any) => {
		setSearch(e.target.value)
	}

	let filters = undefined
	if (type === 'dogs' || roles.breedPost || roles.procedurePost) {
		filters = (
			<aside className={styles.filters}>
				<div className={styles.breedTypes}>
					{type === 'dogs' &&
						(['smallDog', 'mediumDog', 'bigDog'] as const).map(
							type => (
								<button
									key={type}
									className={`${styles.filterButton} ${
										filterType === type ? styles.active : ''
									}`}
									onClick={() =>
										setFilterType(
											filterType === type ? '' : type
										)
									}
								>
									{translations[type]}
								</button>
							)
						)}
					<AddItem
						type='breed'
						Component={SettingsBreedForm}
						data={{
							id: '',
							name: '',
							type: type === 'dogs' ? 'smallDog' : 'cat',
							language,
						}}
						formTitle='Добавление породы'
					/>
				</div>
				<div className={styles.right}>
					<AddItem
						type='procedure'
						Component={SettingsProcedureForm}
						data={{
							id: '',
							name: '',
						}}
						formTitle='Добавление процедуры'
						className={styles.addProcedure}
					/>
					<Input
						name='search'
						title={`${translations.search}:`}
						value={search}
						onChange={onSearch}
						theme='main'
						placeholder={translations.searchPlaceholder}
					/>
				</div>
			</aside>
		)
	}

	return (
		<>
			{filters}
			{procedures.length > 0 && (
				<details className='my-4'>
					<summary className='cursor-pointer'>
						{language === 'ru' ? 'Процедуры' : 'Services'}
					</summary>
					<ul className='flex flex-col gap-3 pl-14 py-3'>
						{procedures.map(procedure => (
							<li key={procedure.id} className='relative'>
								<span
									className={
										procedure.isDeleted
											? 'line-through'
											: ''
									}
								>
									{procedure.name}
								</span>
								<SettingsProcedure
									data={procedure}
									roles={roles}
									theme='dark'
									iconClassname={styles.procedureActions}
									formTitle={
										'Изменение процедуры • ' +
										procedure.name
									}
								/>
							</li>
						))}
					</ul>
				</details>
			)}
			<ul className={classNames(styles.list, styles[type])}>
				{firstLetters.map((letter, i) => (
					<li key={letter} className={styles.item}>
						{type === 'cats' ? (
							i !== 0 && <div className={styles.line}></div>
						) : (
							<div className={styles.line}></div>
						)}
						<div className={styles.title}>{letter}</div>
						<ul className={styles.breeds}>
							{breedsByFirstLetter.get(letter)?.map(breed => (
								<li key={breed.id} className={styles.breed}>
									<Link href={`${breedPath(breed)}#prices`}>
										<span>{breed.name}</span>
									</Link>
									<SettingsBreed
										data={breed}
										theme='dark'
										iconClassname={styles.settings}
										formTitle='Изменение породы'
									/>
								</li>
							))}
						</ul>
					</li>
				))}
			</ul>
		</>
	)
}
