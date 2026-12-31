import { useState } from 'react'
import { postHeaderNavbarLink, putHeaderNavbarLink } from '@/api/header-navbar-link/header-navbar-link.server'
import type { Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'
import { Select } from '@/ui/select/select'

export function SettingsHeaderNavbarLinkForm({ data, headerNavbarLinks }: Fields<'header-navbar-link'>) {
	const [parent, setParent] = useState(data.parentLinkId ?? '')
	const hasChildren = headerNavbarLinks.some(item => item.id === data.id && item.sublinks.length > 0)
	const groups = headerNavbarLinks
		.filter(item => item.id !== data.id && !item.isDeleted && !item.link)
		.map(item => ({ name: item.name, value: item.id }))
	return (
		<SettingsForm
			save={form => data.id ? putHeaderNavbarLink(form, data) : postHeaderNavbarLink(form, data)}
		>
			<Input name='name' title='Название' defaultValue={data.name} required />
			<Input name='link' title='Ссылка' placeholder='Оставьте пустой для группы' defaultValue={data.link} required={!!parent} disabled={hasChildren} />
			<Select name='parentLinkId' title='Родительская группа' empty='Верхний уровень' disabled={hasChildren}
				value={parent} onChange={event => setParent(event.target.value)} options={groups} />
			<Input name='order' title='Порядок' type='number' min={0} max={2147483646} defaultValue={data.order} required={!!data.id} />
		</SettingsForm>
	)
}
