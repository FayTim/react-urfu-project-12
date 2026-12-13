import { createStore } from 'zustand'
import { persist } from 'zustand/middleware'

const createAuthStore = () => createStore(
    persist(
        (set) => ({
            token: null,
            username: null,
            logIn: ({ token, username }) => set({ token, username }),
            logOut: () => set({ token: null, username: null }),
        }),
        { name: 'auth' },
    ),
)

export default createAuthStore