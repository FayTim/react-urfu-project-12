import { createContext, useContext } from 'react'
import { useStore } from 'zustand'

export const StoresContext = createContext(null)

export const useAuthStore = (selector) => useStore(useContext(StoresContext).authStore, selector)
export const useUiStore = (selector) => useStore(useContext(StoresContext).uiStore, selector)
export const useUiStoreApi = () => useContext(StoresContext).uiStore