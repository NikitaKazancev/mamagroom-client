import 'server-only'
import { z } from 'zod'
import { readApi, requireData } from '../request'
import { imageUrl } from '../schema'

export const FILE_NAMES = {
	mainBg: 'main-bg',
} as const

export const FILE_PATHS = {
	mainPage: `pages/home`,
	vacanciesPage: 'pages/vacancies',
	mastersPage: 'pages/masters',
	dogsPage: 'pages/dogs',
	catsPage: 'pages/cats',
} as const

export const EXTERNAL_PATHS = {
	mainPageMainBg: `${FILE_PATHS.mainPage}/${FILE_NAMES.mainBg}`,
	vacanciesPageMainBg: `${FILE_PATHS.vacanciesPage}/${FILE_NAMES.mainBg}`,
	mastersPageMainBg: `${FILE_PATHS.mastersPage}/${FILE_NAMES.mainBg}`,
	dogsPageMainBg: `${FILE_PATHS.dogsPage}/${FILE_NAMES.mainBg}`,
	catsPageMainBg: `${FILE_PATHS.catsPage}/${FILE_NAMES.mainBg}`,
} as const

export type FileName = (typeof FILE_NAMES)[keyof typeof FILE_NAMES]
export type FilePath = (typeof FILE_PATHS)[keyof typeof FILE_PATHS]
export type ExternalPath = (typeof EXTERNAL_PATHS)[keyof typeof EXTERNAL_PATHS]

const destination = z.object({ fileUrl: imageUrl })

export const fileApi = {
	async findDestination(path: FilePath, name: FileName) {
		const result = await readApi('files', destination, 'public', { path, name })
		return requireData(result).fileUrl || undefined
	},
}
