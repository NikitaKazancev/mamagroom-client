'use server'

import { mutate } from '../mutate'
import { httpError } from '../result'
import type { ConstantDto } from './constant.types'

export async function saveConstant(formData: FormData, initial: ConstantDto) {
	const value = formData.get('value')
	if (typeof value !== 'string' || !value.trim() || !initial?.language)
		return httpError(400)
	const { language, type, name, create } = initial
	return mutate('constants', create ? 'POST' : 'PUT', { language, type, name, value, expectedValue: create ? undefined : initial.value },
		create ? 'constantPost' : 'constantPut', ['constants'])
}
