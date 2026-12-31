import { create } from 'zustand'

type Store = {
	activeId: string | null
	show: (id: string) => void
	hide: () => void
}

const useFullTransparentBlockStore = create<Store>(set => ({
	activeId: null,
	show: activeId => set({ activeId }),
	hide: () => set({ activeId: null }),
}))

export default useFullTransparentBlockStore
