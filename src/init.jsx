import { StrictMode } from 'react'
import { MantineProvider } from '@mantine/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import '@mantine/core/styles.css'
import App from './App.jsx'

const init = async (socket) => {
    const queryClient = new QueryClient()

    return (
        <StrictMode>
            <QueryClientProvider client={queryClient}>
                <MantineProvider>
                    <App socket={socket} />
                </MantineProvider>
            </QueryClientProvider>
        </StrictMode>
    )
}

export default init