import { Link, useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { Anchor, Button, Group } from '@mantine/core'
import useAuthStore from '../store/auth.js'
import useUiStore from '../store/ui.js'
import {useTranslation} from "react-i18next";

const Header = () => {
    const { t } = useTranslation()
    const token = useAuthStore((state) => state.token)
    const logOut = useAuthStore((state) => state.logOut)
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const handleLogOut = () => {
        logOut()
        useUiStore.setState({ currentChannelId: null, modal: null })
        queryClient.removeQueries()
        navigate('/login')
    }

    return (
        <Group component="header" justify="space-between" px="md" py="sm" style={{ borderBottom: '1px solid #dee2e6' }}>
            <Anchor component={Link} to="/" fw={700}>{t('appName')}</Anchor>
            <Button color="red" onClick={() => { throw new Error('Sentry test') }}>
                Test error
            </Button>
            {token && <Button onClick={handleLogOut}>{t('logOut')}</Button>}
        </Group>
    )
}

export default Header