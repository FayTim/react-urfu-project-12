import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { addItem, removeFromCache, renameInCache } from '../cache.js'
import { useTranslation } from "react-i18next";
import { hideNotification, notifyError } from "../notify.js";
import { useUiStoreApi } from "../store/context.js";

const useChatSocket = (socket, token) => {
    const queryClient = useQueryClient()
    const [connected, setConnected] = useState(true)
    const uiStore = useUiStoreApi()
    const { t } = useTranslation()

    useEffect(() => {
        const add = async (name, item) => {
            const queryKey = [name, token]
            if (!queryClient.getQueryData(queryKey)) {
                await queryClient.cancelQueries({ queryKey })
                queryClient.invalidateQueries({ queryKey })
                return
            }
            queryClient.setQueryData(queryKey, (old) => addItem(old, item))
        }

        const showOffline = () => {
            setConnected(false)
            notifyError(t('errors.network'), { id: 'network', autoClose: false })
        }
        const showOnline = () => {
            setConnected(true)
            hideNotification('network')
        }
        const onBrowserOnline = () => {
            if (socket.connected) showOnline()
        }

        const handlers = {
            newMessage: (message) => add('messages', message),
            newChannel: (channel) => add('channels', channel),
            renameChannel: (channel) => renameInCache(queryClient, token, channel),
            removeChannel: ({ id }) => removeFromCache(queryClient, uiStore, token, id),
            connect: () => {
                showOnline()
                queryClient.invalidateQueries({ queryKey: ['channels', token] })
                queryClient.invalidateQueries({ queryKey: ['messages', token] })
            },
            disconnect: showOffline,
            connect_error: showOffline,
        }

        Object.entries(handlers).forEach(([event, handler]) => socket.on(event, handler))

        window.addEventListener('offline', showOffline)
        window.addEventListener('online', onBrowserOnline)

        return () => {
            window.removeEventListener('offline', showOffline)
            window.removeEventListener('online', onBrowserOnline)
            hideNotification('network')
            Object.entries(handlers).forEach(([event, handler]) => socket.off(event, handler))
        }
    }, [socket, token, queryClient, uiStore])

    return connected
}

export default useChatSocket