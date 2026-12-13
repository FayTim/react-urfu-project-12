import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Alert, Anchor, Button, Container, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import useAuthStore from '../store/auth.js'
import { useTranslation } from 'react-i18next'
import { notifyError } from '../notify.js'

const LoginPage = () => {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const logIn = useAuthStore((state) => state.logIn)
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    const form = useForm({
        mode: 'uncontrolled',
        initialValues: { username: '', password: '' },
    })

    const handleSubmit = async (values) => {
        setError(null)
        setLoading(true)
        try {
            const response = await fetch('/api/v1/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(values),
            })

            if (response.status === 401) {
                setError(t('errors.auth'))
                return
            }
            if (!response.ok) {
                setError(t('errors.server'))
                return
            }

            logIn(await response.json())
            navigate('/')
        }
        catch {
            notifyError(t('errors.network'))
        }
        finally {
            setLoading(false)
        }
    }

    return (
        <Container size="xs" mt="xl">
            <Title order={1} mb="md">{t('login.title')}</Title>
            <form onSubmit={form.onSubmit(handleSubmit)}>
                <Stack>
                    {error && <Alert color="red">{error}</Alert>}
                    <TextInput
                        label={t('login.username')}
                        name="username"
                        autoComplete="username"
                        required
                        key={form.key('username')}
                        {...form.getInputProps('username')}
                    />
                    <PasswordInput
                        label={t('login.password')}
                        name="password"
                        autoComplete="current-password"
                        required
                        key={form.key('password')}
                        {...form.getInputProps('password')}
                    />
                    <Button type="submit" loading={loading}>{t('login.submit')}</Button>
                </Stack>
            </form>
            <Text mt="md">
                {t('login.noAccount')} <Anchor component={Link} to="/signup">{t('login.signup')}</Anchor>
            </Text>
        </Container>
    )
}

export default LoginPage