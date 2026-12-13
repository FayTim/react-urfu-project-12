import { useEffect, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, Group, Stack, Text, TextInput } from '@mantine/core'
import { sendMessage } from '../api.js'
import { addItem } from '../cache.js'
import useAuthStore from '../store/auth.js'

const MessageForm = ({ channelId }) => {
    const [body, setBody] = useState('')
    const inputRef = useRef(null)
    const { token, username, logOut } = useAuthStore()
    const queryClient = useQueryClient()

    const mutation = useMutation({
        mutationFn: (message) => sendMessage(token, message),
        networkMode: 'always',
        onSuccess: (message) => {
            queryClient.setQueryData(['messages', token], (old) => addItem(old, message))
            setBody('')
        },
        onError: (error) => {
            if (error.status === 401) logOut()
        },
    })

    useEffect(() => {
        inputRef.current.focus()
    }, [mutation.isPending])

    const handleSubmit = (event) => {
        event.preventDefault()
        if (!body.trim() || mutation.isPending) return
        mutation.mutate({ body: body.trim(), channelId, username })
    }

    return (
        <form onSubmit={handleSubmit}>
            <Stack gap="xs">
                {mutation.isError && (
                    <Text c="red" size="sm">Сообщение не отправлено. Проверьте сеть и попробуйте ещё раз.</Text>
                )}
                <Group wrap="nowrap">
                    <TextInput
                        ref={inputRef}
                        flex={1}
                        aria-label="Новое сообщение"
                        placeholder="Введите сообщение..."
                        value={body}
                        readOnly={mutation.isPending}
                        onChange={(event) => setBody(event.currentTarget.value)}
                    />
                    <Button type="submit" loading={mutation.isPending} disabled={!body.trim()}>
                        Отправить
                    </Button>
                </Group>
            </Stack>
        </form>
    )
}

export default MessageForm