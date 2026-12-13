import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, Group, Modal, Text, TextInput } from '@mantine/core'
import { hasLength, useForm } from '@mantine/form'
import { createChannel, removeChannel, renameChannel } from '../api.js'
import { addItem, removeFromCache, renameInCache } from '../cache.js'
import { useAuthStore, useUiStore } from '../store/context.js'
import { useTranslation } from "react-i18next";
import { notifySuccess } from '../notify.js'
import clean from '../profanity.js'
import { useUiStoreApi } from "../store/context.js";

const useChannelMutation = (mutationFn, onSuccess) => {
    const { t } = useTranslation()
    const logOut = useAuthStore((state) => state.logOut)
    const closeModal = useUiStore((state) => state.closeModal)

    return useMutation({
        mutationFn,
        networkMode: 'always',
        onSuccess: (data) => {
            onSuccess(data)
            closeModal()
        },
        onError: (error) => {
            if (error.status !== 401) return
            closeModal()
            logOut()
        },
    })
}

const NameModal = ({ title, initialName, channels, mutation }) => {
    const { t } = useTranslation()
    const checkLength = hasLength({ min: 3, max: 20 }, t('errors.length'))
    const closeModal = useUiStore((state) => state.closeModal)
    const form = useForm({
        initialValues: { name: initialName },
        validate: {
            name: (value) => checkLength(value)
                ?? (channels.some(({ name }) => name === clean(value.trim())) ? t('errors.channelExists') : null),        },
    })

    return (
        <Modal opened onClose={closeModal} title={title}>
            <form onSubmit={form.onSubmit(({ name }) => !mutation.isPending && mutation.mutate(clean(name.trim())))}>                <TextInput
                    data-autofocus
                    aria-label={t('modals.channelName')}
                    onFocus={(event) => event.target.select()}
                    {...form.getInputProps('name')}
                />
                {mutation.isError && <Text c="red" size="sm">{t('errors.save')}</Text>}
                <Group justify="flex-end" mt="md">
                    <Button variant="default" onClick={closeModal}>{t('modals.cancel')}</Button>
                    <Button type="submit" loading={mutation.isPending}>{t('modals.submit')}</Button>
                </Group>
            </form>
        </Modal>
    )
}

const AddModal = ({ channels }) => {
    const { t } = useTranslation()
    const token = useAuthStore((state) => state.token)
    const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId)
    const queryClient = useQueryClient()
    const mutation = useChannelMutation(
        (name) => createChannel(token, name),
        (channel) => {
            queryClient.setQueryData(['channels', token], (old) => addItem(old, channel))
            setCurrentChannelId(channel.id)
            notifySuccess(t('toasts.channelAdded'))
            },
    )

    return <NameModal title={t('modals.addTitle')} initialName="" channels={channels} mutation={mutation} />
}

const RenameModal = ({ channels, channel }) => {
    const { t } = useTranslation()
    const token = useAuthStore((state) => state.token)
    const queryClient = useQueryClient()
    const mutation = useChannelMutation(
        (name) => renameChannel(token, channel.id, name),
        (updated) => {
            renameInCache(queryClient, token, updated)
            notifySuccess(t('toasts.channelRenamed'))
        },
    )

    return <NameModal title={t('modals.renameTitle')} initialName={channel.name} channels={channels} mutation={mutation} />
}

const RemoveModal = ({ channel }) => {
    const { t } = useTranslation()
    const token = useAuthStore((state) => state.token)
    const closeModal = useUiStore((state) => state.closeModal)
    const uiStore = useUiStoreApi()
    const queryClient = useQueryClient()
    const mutation = useChannelMutation(
        () => removeChannel(token, channel.id),
        () => {
            removeFromCache(queryClient, uiStore, token, id)
            notifySuccess(t('toasts.channelRemoved'))
        },
    )

    const handleSubmit = (event) => {
        event.preventDefault()
        if (!mutation.isPending) mutation.mutate()
    }

    return (
        <Modal opened onClose={closeModal} title={t('modals.removeTitle')}>
            <form onSubmit={handleSubmit}>
                <Text>{t('modals.confirmRemove', { name: channel.name })}</Text>
                {mutation.isError && <Text c="red" size="sm">{t('errors.remove')}</Text>}
                <Group justify="flex-end" mt="md">
                    <Button variant="default" onClick={closeModal}>{t('modals.cancel')}</Button>
                    <Button data-autofocus type="submit" color="red" loading={mutation.isPending}>{t('modals.remove')}</Button>
                </Group>
            </form>
        </Modal>
    )
}

const modals = { add: AddModal, rename: RenameModal, remove: RemoveModal }

const ChannelModals = ({ channels }) => {
    const modal = useUiStore((state) => state.modal)
    if (!modal) return null

    const Component = modals[modal.type]
    return <Component channels={channels} channel={modal.channel} />
}

export default ChannelModals