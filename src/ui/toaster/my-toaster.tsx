import { Toaster } from 'react-hot-toast'

export const MyToaster = () => {
	return <Toaster position='bottom-right' gutter={12} toastOptions={{ style: { pointerEvents: 'none' } }} />
}
