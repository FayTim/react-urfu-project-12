import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Alert, Anchor, Button, Container, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import useAuthStore from '../store/auth.js'
import {useTranslation} from "react-i18next";
import { notifyError } from '../notify.js'

const required = 'Обязательное поле'

const SignupPage = () => {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const logIn = useAuthStore((state) => state.logIn)
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    const form = useForm({
        mode: 'uncontrolled',
        initialValues: { username: '', password: '', confirmPassword: '' },
        validate: {
            username: (value) => {
                const { length } = value.trim()
                if (length === 0) return t('errors.required')
                return length < 3 || length > 20 ? t('errors.length') : null
            },
            password: (value) => {
                if (!value) return t('errors.required')
                return value.length < 6 ? t('errors.passwordLength') : null
            },
            confirmPassword: (value, values) => {
                if (!value) return t('errors.required')
                return value !== values.password ? t('errors.passwordMatch') : null
            },
        },
    })

    const handleSubmit = async ({ username, password }) => {
        setError(null)
        setLoading(true)
        try {
            const response = await fetch('/api/v1/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: username.trim(), password }),
            })

            if (response.status === 409) {
                setError(t('errors.userExists'))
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
            <Title order={1} mb="md">{t('signup.title')}</Title>
            <form onSubmit={form.onSubmit(handleSubmit)}>
                <Stack>
                    {error && <Alert color="red">{error}</Alert>}
                    <TextInput
                        label={t('signup.username')}
                        autoComplete="username"
                        withAsterisk
                        key={form.key('username')}
                        {...form.getInputProps('username')}
                    />
                    <PasswordInput
                        label={t('signup.password')}
                        autoComplete="new-password"
                        withAsterisk
                        key={form.key('password')}
                        {...form.getInputProps('password')}
                    />
                    <PasswordInput
                        label={t('signup.confirmPassword')}
                        autoComplete="new-password"
                        withAsterisk
                        key={form.key('confirmPassword')}
                        {...form.getInputProps('confirmPassword')}
                    />
                    <Button type="submit" loading={loading}>{t('signup.submit')}</Button>
                </Stack>
            </form>
            <Text mt="md">
                {t('signup.hasAccount')} <Anchor component={Link} to="/login">{t('signup.login')}</Anchor>
            </Text>
        </Container>
    )
}

export default SignupPage