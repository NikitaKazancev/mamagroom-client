import type { ConstantDto } from '@/api/constant/constant.types'
import type { ExternalPath } from '@/api/file/file.api'
import type { BreedDto } from '@/api/breed/breed.api'
import type { PriceDto } from '@/api/price/price.api'
import type { ProcedureDto, Procedure } from '@/api/procedure/procedure.api'
import type { ReviewDto } from '@/api/review/review.api'
import type { VacancyDto } from '@/api/vacancy/vacancy.api'
import type { MasterDto } from '@/api/master/master.api'
import type { ValueDto } from '@/api/values/values.api'
import type { MainSliderDto } from '@/api/main-slider/main-slider.api'
import type { HeaderNavbarLinkDto, HeaderNavbarLink } from '@/api/header-navbar-link/header-navbar-link.api'

export type ConstantKind = 'constant_short' | 'constant_long'

export type Item =
	| { type: 'breed'; data: BreedDto }
	| { type: 'price'; data: PriceDto; procedures: Procedure[] }
	| { type: 'procedure'; data: ProcedureDto }
	| { type: 'review'; data: ReviewDto }
	| { type: 'vacancy'; data: VacancyDto }
	| { type: 'master'; data: MasterDto }
	| { type: 'value'; data: ValueDto }
	| { type: 'main-slider'; data: MainSliderDto }
	| { type: 'header-navbar-link'; data: HeaderNavbarLinkDto; headerNavbarLinks: HeaderNavbarLink[] }

export type Editor = { formTitle: string } & (
	| Item
	| { type: ConstantKind; data: ConstantDto; title: string }
	| { type: 'file'; data: { path: ExternalPath } }
	| { type: 'auth' }
)

export type Fields<T extends Editor['type']> = Extract<Editor, { type: T }>
