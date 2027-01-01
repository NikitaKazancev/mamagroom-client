'use server'

import { changeItem, versioned } from '../mutate'
import type { ProcedureDto } from './procedure.api'

export async function postProcedure(form: FormData, data: ProcedureDto) {
	return changeItem('procedure', 'POST', undefined, { language: data.language, name: form.get('name') })
}

export async function putProcedure(form: FormData, data: ProcedureDto) {
	return changeItem('procedure', 'PUT', data?.id, versioned({ language: data.language, name: form.get('name') }, data.updatedAt))
}

export async function deleteProcedure(id: string) {
	return changeItem('procedure', 'DELETE', id)
}

export async function recoverProcedure(data: ProcedureDto) {
	return changeItem('procedure', 'PUT', data?.id, { expectedUpdatedAt: data.updatedAt }, true)
}
