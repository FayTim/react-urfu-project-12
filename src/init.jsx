import { StrictMode } from 'react'
import { MantineProvider } from '@mantine/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import i18next from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { Notifications } from '@mantine/notifications'
import '@mantine/core/styles.css'
import App from './App.jsx'
import ru from './locales/ru.js'

const init = async (socket) => {
    const i18n = i18next.createInstance()
    await i18n.use(initReactI18next).init({
        resources: { ru },
        lng: 'ru',
        fallbackLng: 'ru',
        interpolation: { escapeValue: false },
    })
    const queryClient = new QueryClient()

    return (
        <StrictMode>
            <I18nextProvider i18n={i18n}>
                <QueryClientProvider client={queryClient}>
                    <MantineProvider>
                        <Notifications position="top-right" />
                        <App socket={socket} />
                    </MantineProvider>
                </QueryClientProvider>
            </I18nextProvider>
        </StrictMode>
    )
}

export default init