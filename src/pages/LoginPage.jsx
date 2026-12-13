import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Alert, Anchor, Button, Container, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import useAuthStore from '../store/auth.js'


const LoginPage = () => {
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
                setError('Неверные имя пользователя или пароль')
                return
            }
            if (!response.ok) {
                setError('Ошибка сервера. Попробуйте позже')
                return
            }

            logIn(await response.json())
            navigate('/')
        }
        catch {
            setError('Ошибка сети. Проверьте соединение')
        }
        finally {
            setLoading(false)
        }
    }

    return (
        <Container size="xs" mt="xl">
            <Title order={1} mb="md">Войти</Title>
            <form onSubmit={form.onSubmit(handleSubmit)}>
                <Stack>
                    {error && <Alert color="red">{error}</Alert>}
                    <TextInput
                        label="Ваш ник"
                        name="username"
                        autoComplete="username"
                        required
                        key={form.key('username')}
                        {...form.getInputProps('username')}
                    />
                    <PasswordInput
                        label="Пароль"
                        name="password"
                        autoComplete="current-password"
                        required
                        key={form.key('password')}
                        {...form.getInputProps('password')}
                    />
                    <Button type="submit" loading={loading}>Войти</Button>
                </Stack>
            </form>
            <Text mt="md">
                Нет аккаунта? <Anchor component={Link} to="/signup">Регистрация</Anchor>
            </Text>
        </Container>
    )
}

export default LoginPage