'use server'

import { changeItem } from '../mutate'
import type { MasterDto } from './master.api'

export async function postMaster(form: FormData) {
	return changeItem('master', 'POST', undefined, form)
}

export async function putMaster(form: FormData, data: MasterDto) {
	return changeItem('master', 'PUT', data?.id, form)
}

export async function deleteMaster(id: string) {
	return changeItem('master', 'DELETE', id)
}

export async function recoverMaster(data: MasterDto) {
	return changeItem('master', 'PUT', data?.id, { ...data, isDeleted: false })
}
