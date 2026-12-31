'use server'

import { changeItem, versioned } from '../mutate'
import type { MasterDto } from './master.api'

export async function postMaster(form: FormData) {
	return changeItem('master', 'POST', undefined, form)
}

export async function putMaster(form: FormData, data: MasterDto) {
	return changeItem('master', 'PUT', data?.id, versioned(form, data.updatedAt))
}

export async function deleteMaster(id: string) {
	return changeItem('master', 'DELETE', id)
}

export async function recoverMaster(data: MasterDto) {
	return changeItem('master', 'PUT', data?.id, { expectedUpdatedAt: data.updatedAt }, true)
}
