import { ActionIcon, Box, Group, Menu, NavLink, Stack, Title } from '@mantine/core'
import useUiStore from '../store/ui.js'

const ChannelList = ({ channels, currentId }) => {
    const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId)
    const openModal = useUiStore((state) => state.openModal)

    return (
        <Stack w={220} p="md" gap="xs" mih={0} style={{ flexShrink: 0 }}>
            <Group justify="space-between">
                <Title order={4}>Каналы</Title>
                <ActionIcon aria-label="Добавить канал" onClick={() => openModal('add')}>+</ActionIcon>
            </Group>
            <Box flex={1} mih={0} style={{ overflowY: 'auto' }}>
                {channels.map((channel) => (
                    <Group key={channel.id} wrap="nowrap" gap={4}>
                        <NavLink
                            component="button"
                            flex={1}
                            miw={0}
                            noWrap
                            label={`# ${channel.name}`}
                            active={channel.id === currentId}
                            onClick={() => setCurrentChannelId(channel.id)}
                        />
                        {channel.removable && (
                            <Menu>
                                <Menu.Target>
                                    <ActionIcon variant="subtle" aria-label="Управление каналом">⋮</ActionIcon>
                                </Menu.Target>
                                <Menu.Dropdown>
                                    <Menu.Item onClick={() => openModal('rename', channel)}>Переименовать</Menu.Item>
                                    <Menu.Item color="red" onClick={() => openModal('remove', channel)}>Удалить</Menu.Item>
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