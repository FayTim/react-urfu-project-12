import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { addItem, removeFromCache, renameInCache } from '../cache.js'

const useChatSocket = (socket, token) => {
    const queryClient = useQueryClient()
    const [connected, setConnected] = useState(true)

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

        const handlers = {
            newMessage: (message) => add('messages', message),
            newChannel: (channel) => add('channels', channel),
            renameChannel: (channel) => renameInCache(queryClient, token, channel),
            removeChannel: ({ id }) => removeFromCache(queryClient, token, id),
            connect: () => {
                setConnected(true)
                queryClient.invalidateQueries({ queryKey: ['channels', token] })
                queryClient.invalidateQueries({ queryKey: ['messages', token] })
            },
            disconnect: () => setConnected(false),
            connect_error: () => setConnected(false),
        }

        Object.entries(handlers).forEach(([event, handler]) => socket.on(event, handler))

        return () => {
            Object.entries(handlers).forEach(([event, handler]) => socket.off(event, handler))
        }
    }, [socket, token, queryClient])

    return connected
}

export default useChatSocket