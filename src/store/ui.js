import { create } from 'zustand'

const useUiStore = create((set) => ({
    currentChannelId: null,
    setCurrentChannelId: (id) => set({ currentChannelId: id }),
}))

export default useUiStore