import useUiStore from './store/ui.js'

export const addItem = (list = [], item) => (
    list.some(({ id }) => id === item.id) ? list : [...list, item]
)

export const renameInCache = (queryClient, token, channel) => {
    queryClient.setQueryData(['channels', token], (old) => (
        old?.map((item) => (item.id === channel.id ? { ...item, ...channel } : item))
    ))
}

export const removeFromCache = (queryClient, token, id) => {
    queryClient.setQueryData(['channels', token], (old) => old?.filter((item) => item.id !== id))
    queryClient.setQueryData(['messages', token], (old) => old?.filter((item) => item.channelId !== id))

    const { currentChannelId, setCurrentChannelId } = useUiStore.getState()
    if (currentChannelId === id) setCurrentChannelId(null) // null означает канал по умолчанию
}