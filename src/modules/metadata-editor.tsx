import type { FullConstantName, ConstantDto } from '@/api/constant/constant.types'
import { SettingsConstant } from '@/components/settings/constant/settings-constant'
import { getRoles } from '@/context/viewer.server'

export async function MetadataEditor({ page, constants }: {
	page: 'dogs' | 'cats' | 'masters'
	constants: FullConstantName
}) {
	const roles = await getRoles()
	if (!roles.constantPost && !roles.constantPut) return null
	const type = `${page}-page` as const
	const fields: [ConstantDto['name'], string, string | undefined][] = [
		['about-us-description', 'Описание раздела', constants[`${page}Page_aboutUsDescription`]],
		['values-title', 'Название списка', constants[`${page}Page_valuesTitle`]],
	]
	if (page !== 'masters') fields.unshift(['about-us-title', 'Название раздела', constants[`${page}Page_aboutUsTitle`]])
	return <details data-editor className='m-8'>
		<summary>Структурированные данные страницы</summary>
		{fields.map(([name, label, value]) => <SettingsConstant key={name}
			title='Значение' theme='dark' formTitle={label} data={{ type, name, value }}
			type={name === 'about-us-description' ? 'constant_long' : 'constant_short'}>
			<p>{label} — {value ?? 'не указано'}</p>
		</SettingsConstant>)}
	</details>
}
