import { AuthDto } from '@/api/auth/auth.api'
import { BreedDto } from '@/api/breed/breed.api'
import { ConstantDto } from '@/api/constant/constant.types'
import { ExternalPath } from '@/api/file/file.api'
import {
	HeaderNavbarLink,
	HeaderNavbarLinkDto,
} from '@/api/header-navbar-link/header-navbar-link.api'
import { MainSliderDto } from '@/api/main-slider/main-slider.api'
import { MasterDto } from '@/api/master/master.api'
import { PriceDto } from '@/api/price/price.api'
import { Procedure, ProcedureDto } from '@/api/procedure/procedure.api'
import { ReviewDto } from '@/api/review/review.api'
import { VacancyDto } from '@/api/vacancy/vacancy.api'
import { ValueDto } from '@/api/values/values.api'
import { ComponentType } from 'react'
import { create } from 'zustand'

export type SettingsFormType =
	| 'constant_short'
	| 'constant_long'
	| 'auth'
	| 'file'
	| 'header-navbar-link'
	| 'value'
	| 'main-slider'
	| 'breed'
	| 'price'
	| 'procedure'
	| 'master'
	| 'vacancy'
	| 'review'
	| undefined
export type SettingsFormData =
	| ConstantDto
	| AuthDto
	| HeaderNavbarLinkDto
	| ValueDto
	| MainSliderDto
	| BreedDto
	| PriceDto
	| ProcedureDto
	| MasterDto
	| VacancyDto
	| ReviewDto
	| { path: ExternalPath }
	| undefined
export type SettingFormSetData = (data: SettingsFormData) => void
export type SettingsFormComponent = ComponentType<{
	data: SettingsFormData
	setData: SettingFormSetData
	type: SettingsFormType
	headerNavbarLinks?: HeaderNavbarLink[]
	procedures?: Procedure[]
	formTitle: string
	method?: 'post' | 'put'
}> | null

export type Store = {
	isShown: boolean
	formTitle: string
	hide: () => void
	Component: SettingsFormComponent
	componentProps?: Record<string, any>
	data: SettingsFormData
	headerNavbarLinks?: HeaderNavbarLink[]
	procedures?: Procedure[]
	type: SettingsFormType
	method: 'post' | 'put'
	show: ({
		componentProps,
		type,
		Component,
		data,
		headerNavbarLinks,
		procedures,
		method,
		formTitle,
	}: {
		Component: SettingsFormComponent
		componentProps?: Record<string, any>
		type: SettingsFormType
		data?: SettingsFormData
		headerNavbarLinks?: HeaderNavbarLink[]
		procedures?: Procedure[]
		method: 'post' | 'put'
		formTitle: string
	}) => void
	setData: SettingFormSetData
}

const useSettingsStore = create<Store>(set => ({
	isShown: false,
	formTitle: 'Настройки',
	hide: () => set({
		isShown: false,
		data: undefined,
		Component: null,
		componentProps: undefined,
		headerNavbarLinks: undefined,
		procedures: undefined,
	}),
	Component: null,
	componentProps: {},
	type: 'constant_short',
	method: 'put',
	show: ({
		componentProps,
		type,
		Component,
		data,
		headerNavbarLinks,
		procedures,
		method,
		formTitle,
	}) =>
		set({
			isShown: true,
			componentProps,
			type,
			Component,
			data,
			headerNavbarLinks,
			procedures,
			method,
			formTitle,
		}),
	data: undefined,
	setData: data => set({ data }),
}))

export default useSettingsStore
