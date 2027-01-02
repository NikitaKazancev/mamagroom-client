'use server'

import { changeItem, versioned } from '../mutate'
import type { ProcedureDto } from './procedure.api'

export async function postProcedure(form: FormData) {
	return changeItem('procedure', 'POST', undefined, { name: form.get('name'), nameEn: form.get('nameEn') })
}

export async function putProcedure(form: FormData, data: ProcedureDto) {
	return changeItem('procedure', 'PUT', data?.id, versioned({ name: form.get('name'), nameEn: form.get('nameEn') }, data.updatedAt))
}

export async function deleteProcedure(id: string, expectedUpdatedAt: string) {
	return changeItem('procedure', 'DELETE', id, { expectedUpdatedAt })
}

export async function recoverProcedure(data: ProcedureDto) {
	return changeItem('procedure', 'PUT', data?.id, { expectedUpdatedAt: data.updatedAt }, true)
}
