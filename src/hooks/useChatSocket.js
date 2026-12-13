import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { addMessage } from '../api.js'

const useChatSocket = (socket, token) => {
    const queryClient = useQueryClient()
    const [connected, setConnected] = useState(true)

    useEffect(() => {
        const queryKey = ['messages', token]

        const onNewMessage = async (message) => {
            // список ещё загружается: запрашиваем его заново
            if (!queryClient.getQueryData(queryKey)) {
                await queryClient.cancelQueries({ queryKey })
                queryClient.invalidateQueries({ queryKey })
                return
            }
            queryClient.setQueryData(queryKey, (old) => addMessage(old, message))
        }
        const onConnect = () => {
            setConnected(true)
            // догружаем то, что пропустили без связи
            queryClient.invalidateQueries({ queryKey })
        }
        const onDisconnect = () => setConnected(false)

        socket.on('newMessage', onNewMessage)
        socket.on('connect', onConnect)
        socket.on('disconnect', onDisconnect)
        socket.on('connect_error', onDisconnect)

        return () => {
            socket.off('newMessage', onNewMessage)
            socket.off('connect', onConnect)
            socket.off('disconnect', onDisconnect)
            socket.off('connect_error', onDisconnect)
        }
    }, [socket, token, queryClient])

    return connected
}

export default useChatSocket