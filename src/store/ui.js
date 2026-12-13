import { createStore } from 'zustand'

const createUiStore = () => createStore((set) => ({
    currentChannelId: null,
    modal: null,
    setCurrentChannelId: (id) => set({ currentChannelId: id }),
    openModal: (type, channel = null) => set({ modal: { type, channel } }),
    closeModal: () => set({ modal: null }),
}))

export default createUiStore