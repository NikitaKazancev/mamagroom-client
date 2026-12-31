import type { Editor } from '../editor'
import { AuthForm } from '@/modules/auth/auth-form'
import { SettingsConstantForm } from '@/components/settings/constant/settings-constant-form'
import { SettingsFileForm } from '@/components/settings/file/settings-file-form'
import { SettingsBreedForm } from '@/components/settings/breeds/breeds-form'
import { SettingsPriceForm } from '@/components/settings/prices/prices-form'
import { SettingsProcedureForm } from '@/components/settings/procedure/procedure-form'
import { SettingsReviewForm } from '@/components/settings/review/review-form'
import { SettingsVacancyForm } from '@/components/settings/vacancy/vacancy-form'
import { SettingsMasterForm } from '@/components/settings/master/master-form'
import { SettingsValueForm } from '@/components/settings/values/values-form'
import { SettingsMainSliderForm } from '@/components/settings/main-slider/main-slider-form'
import { SettingsHeaderNavbarLinkForm } from '@/components/settings/header-navbar-link/settings-header-navbar-link-form'
import { DialogContext } from './settings-form'

function renderEditor(editor: Editor) {
	switch (editor.type) {
		case 'auth': return <AuthForm />
		case 'file': return <SettingsFileForm {...editor} />
		case 'constant_short':
		case 'constant_long': return <SettingsConstantForm {...editor} />
		case 'breed': return <SettingsBreedForm {...editor} />
		case 'price': return <SettingsPriceForm {...editor} />
		case 'procedure': return <SettingsProcedureForm {...editor} />
		case 'review': return <SettingsReviewForm {...editor} />
		case 'vacancy': return <SettingsVacancyForm {...editor} />
		case 'master': return <SettingsMasterForm {...editor} />
		case 'value': return <SettingsValueForm {...editor} />
		case 'main-slider': return <SettingsMainSliderForm {...editor} />
		case 'header-navbar-link': return <SettingsHeaderNavbarLinkForm {...editor} />
	}
}

export default function EditorDialog({ editor, close }: { editor: Editor; close: () => void }) {
	return (
		<DialogContext value={{ title: editor.formTitle, close }}>
			{renderEditor(editor)}
		</DialogContext>
	)
}
