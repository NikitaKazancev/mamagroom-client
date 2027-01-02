import type { ConstantDto } from '@/api/constant/constant.types'
import type { MessengerSetting } from '@/api/constant/messenger'
import type { ExternalPath } from '@/api/file/file.api'
import type { BreedDto } from '@/api/breed/breed.api'
import type { PriceDto } from '@/api/price/price.api'
import type { ProcedureDto, Procedure } from '@/api/procedure/procedure.api'

export type ConstantKind = 'constant_short' | 'constant_long'

export type Item =
	| { type: 'breed'; data: BreedDto }
	| { type: 'price'; data: PriceDto; procedures: Procedure[] }
	| { type: 'procedure'; data: ProcedureDto }

export type Editor = { formTitle: string } & (
	| Item
	| { type: ConstantKind; data: ConstantDto; title: string }
	| { type: 'messenger'; data: MessengerSetting; title: string }
	| { type: 'file'; data: { path: ExternalPath } }
	| { type: 'auth' }
)

export type Fields<T extends Editor['type']> = Extract<Editor, { type: T }>
