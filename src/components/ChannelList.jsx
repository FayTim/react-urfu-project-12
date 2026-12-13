import { ActionIcon, Box, Group, Menu, NavLink, Stack, Title } from '@mantine/core'
import useUiStore from '../store/ui.js'
import { useTranslation } from 'react-i18next'

const ChannelList = ({ channels, currentId }) => {
    const { t } = useTranslation()
    const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId)
    const openModal = useUiStore((state) => state.openModal)

    return (
        <Stack w={220} p="md" gap="xs" mih={0} style={{ flexShrink: 0 }}>
            <Group justify="space-between">
                <Title order={4}>{t('chat.channels')}</Title>
                <ActionIcon aria-label={t('chat.addChannel')} onClick={() => openModal('add')}>+</ActionIcon>
            </Group>
            <Box flex={1} mih={0} style={{ overflowY: 'auto' }}>
                {channels.map((channel) => (
                    <Group key={channel.id} wrap="nowrap" gap={4}>
                        <NavLink
                            component="button"
                            flex={1}
                            miw={0}
                            noWrap
                            label={t('chat.channelName', { name: channel.name })}
                            active={channel.id === currentId}
                            onClick={() => setCurrentChannelId(channel.id)}
                        />
                        {channel.removable && (
                            <Menu>
                                <Menu.Target>
                                    <ActionIcon variant="subtle" aria-label={t('chat.manageChannel')}>⋮</ActionIcon>
                                </Menu.Target>
                                <Menu.Dropdown>
                                    <Menu.Item onClick={() => openModal('rename', channel)}>{t('chat.rename')}</Menu.Item>
                                    <Menu.Item color="red" onClick={() => openModal('remove', channel)}>{t('chat.remove')}</Menu.Item>
                                </Menu.Dropdown>
                            </Menu>
                        )}
                    </Group>
                ))}
            </Box>
        </Stack>
    )
}

export default ChannelList