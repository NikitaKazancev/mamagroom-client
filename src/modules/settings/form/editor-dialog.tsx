import type { Editor } from '../editor'
import { AuthForm } from '@/modules/auth/auth-form'
import { MessengerForm, SettingsConstantForm } from '@/components/settings/constant/settings-constant-form'
import { SettingsFileForm } from '@/components/settings/file/settings-file-form'
import { SettingsBreedForm } from '@/components/settings/breeds/breeds-form'
import { SettingsPriceForm } from '@/components/settings/prices/prices-form'
import { SettingsProcedureForm } from '@/components/settings/procedure/procedure-form'
import { DialogContext } from './settings-form'

function renderEditor(editor: Editor) {
	switch (editor.type) {
		case 'auth': return <AuthForm />
		case 'messenger': return <MessengerForm {...editor} />
		case 'file': return <SettingsFileForm {...editor} />
		case 'constant_short':
		case 'constant_long': return <SettingsConstantForm {...editor} />
		case 'breed': return <SettingsBreedForm {...editor} />
		case 'price': return <SettingsPriceForm {...editor} />
		case 'procedure': return <SettingsProcedureForm {...editor} />
	}
}

export default function EditorDialog({ editor, close }: { editor: Editor; close: () => void }) {
	return (
		<DialogContext value={{ title: editor.formTitle, close }}>
			{renderEditor(editor)}
		</DialogContext>
	)
}
