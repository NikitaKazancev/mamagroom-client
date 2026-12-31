'use server'

import { changeItem } from '../mutate'
import type { ProcedureDto } from './procedure.api'

export async function postProcedure(form: FormData, data: ProcedureDto) {
	return changeItem('procedure', 'POST', undefined, { ...data, ...Object.fromEntries(form) })
}

export async function putProcedure(form: FormData, data: ProcedureDto) {
	return changeItem('procedure', 'PUT', data?.id, { ...data, ...Object.fromEntries(form) })
}

export async function deleteProcedure(id: string) {
	return changeItem('procedure', 'DELETE', id)
}

export async function recoverProcedure(data: ProcedureDto) {
	return changeItem('procedure', 'PUT', data?.id, { ...data, isDeleted: false })
}
