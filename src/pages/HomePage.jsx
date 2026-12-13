import { useEffect, useRef } from 'react'
import { Navigate } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Alert, Box, Flex, Loader, Stack, Text, Title } from '@mantine/core'
import { getChannels, getMessages } from '../api.js'
import ChannelList from '../components/ChannelList.jsx'
import ChannelModals from '../components/ChannelModals.jsx'
import MessageForm from '../components/MessageForm.jsx'
import useChatSocket from '../hooks/useChatSocket.js'
import useAuthStore from '../store/auth.js'
import useUiStore from '../store/ui.js'
import {useTranslation} from "react-i18next";
import { notifyError } from '../notify.js'

const MessageList = ({ messages }) => {
    const { t } = useTranslation()
    const bottomRef = useRef(null)

    useEffect(() => {
        bottomRef.current.scrollIntoView()
    }, [messages.length])

    return (
        <Box flex={1} mih={0} style={{ overflowY: 'auto', overflowWrap: 'anywhere' }}>
            {messages.map(({ id, username, body }) => (
                <Text key={id}><b>{username}</b>: {body}</Text>
            ))}
            <div ref={bottomRef} />
        </Box>
    )
}

const Chat = ({ token, socket }) => {
    const { t } = useTranslation()
    const connected = useChatSocket(socket, token)
    const logOut = useAuthStore((state) => state.logOut)
    const currentChannelId = useUiStore((state) => state.currentChannelId)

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

    useEffect(() => {
        if (!error) return
        if (error.status === 401) {
            logOut()
            return
        }
        notifyError(t(error.status ? 'errors.load' : 'errors.network'), { id: 'load' })
    }, [error, logOut, t])

    const channels = channelsQuery.data
    const allMessages = messagesQuery.data

    if (error && (!channels || !allMessages)) return <Alert color="red">{t('errors.load')}</Alert>
    if (!channels || !allMessages) return <Loader m="xl" />

    const current = channels.find(({ id }) => id === currentChannelId) ?? channels[0]
    const messages = allMessages.filter(({ channelId }) => channelId === current.id)

    return (
        <Flex h="100%">
            <ChannelList channels={channels} currentId={current.id} />
            <Stack flex={1} p="md" miw={0} mih={0}>
                <Title order={4}>{t('chat.channelName', { name: current.name })}</Title>
                <MessageList key={`list-${current.id}`} messages={messages} />
                {!connected && <Alert color="yellow">{t('chat.reconnecting')}</Alert>}
                <MessageForm key={`form-${current.id}`} channelId={current.id} />
            </Stack>
            <ChannelModals channels={channels} />
        </Flex>
    )
}

const HomePage = ({ socket }) => {
    const token = useAuthStore((state) => state.token)

    return token ? <Chat token={token} socket={socket} /> : <Navigate to="/login" replace />
}

export default HomePage