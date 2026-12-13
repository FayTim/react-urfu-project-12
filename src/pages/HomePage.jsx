import { useEffect } from 'react'
import { Navigate } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Alert, Flex, Loader, NavLink, ScrollArea, Stack, Text, Title } from '@mantine/core'
import { getChannels, getMessages } from '../api.js'
import useAuthStore from '../store/auth.js'
import useUiStore from '../store/ui.js'
import MessageForm from '../components/MessageForm.jsx'
import useChatSocket from '../hooks/useChatSocket.js'

const Chat = ({ token, socket }) => {
    const connected = useChatSocket(socket, token)
    const logOut = useAuthStore((state) => state.logOut)
    const currentChannelId = useUiStore((state) => state.currentChannelId)
    const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId)

    const channelsQuery = useQuery({
        queryKey: ['channels', token],
        queryFn: () => getChannels(token),
        retry: false,
    })
    const messagesQuery = useQuery({
        queryKey: ['messages', token],
        queryFn: () => getMessages(token),
        retry: false,
    })

    const error = channelsQuery.error ?? messagesQuery.error

    // токен устарел или недействителен
    useEffect(() => {
        if (error?.status === 401) logOut()
    }, [error, logOut])

    if (error && (!channelsQuery.data || !messagesQuery.data)) return <Alert color="red">Не удалось загрузить данные</Alert>
    if (channelsQuery.isPending || messagesQuery.isPending) return <Loader m="xl" />

    const channels = channelsQuery.data
    const currentChannel = channels.find(({ id }) => id === currentChannelId) ?? channels[0]
    const messages = messagesQuery.data.filter(({ channelId }) => channelId === currentChannel?.id)

    return (
        <Flex h="100dvh">
            <Stack w={220} p="md" gap="xs">
                <Title order={4}>Каналы</Title>
                <ScrollArea>
                    {channels.map(({ id, name }) => (
                        <NavLink
                            key={id}
                            component="button"
                            label={`# ${name}`}
                            active={id === currentChannel?.id}
                            onClick={() => setCurrentChannelId(id)}
                        />
                    ))}
                </ScrollArea>
            </Stack>

            <Stack flex={1} p="md" miw={0}>
                <Title order={4}># {currentChannel?.name}</Title>
                <ScrollArea flex={1}>
                    {messages.map(({ id, username, body }) => (
                        <Text key={id}><b>{username}</b>: {body}</Text>
                    ))}
                </ScrollArea>
                {!connected && <Alert color="yellow">Нет соединения. Переподключаемся...</Alert>}
                <MessageForm channelId={currentChannel?.id} />
            </Stack>
        </Flex>
    )
}

const HomePage = ({ socket }) => {
    const token = useAuthStore((state) => state.token)

    return token ? <Chat token={token} socket={socket} /> : <Navigate to="/login" replace />
}

export default HomePage