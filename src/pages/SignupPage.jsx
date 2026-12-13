import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Alert, Anchor, Button, Container, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { useForm } from '@mantine/form'
import useAuthStore from '../store/auth.js'

const required = 'Обязательное поле'

const SignupPage = () => {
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
                if (length === 0) return required
                return length < 3 || length > 20 ? 'От 3 до 20 символов' : null
            },
            password: (value) => {
                if (!value) return required
                return value.length < 6 ? 'Не менее 6 символов' : null
            },
            confirmPassword: (value, values) => {
                if (!value) return required
                return value !== values.password ? 'Пароли должны совпадать' : null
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
                setError('Такой пользователь уже существует')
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
            <Title order={1} mb="md">Регистрация</Title>
            <form onSubmit={form.onSubmit(handleSubmit)}>
                <Stack>
                    {error && <Alert color="red">{error}</Alert>}
                    <TextInput
                        label="Имя пользователя"
                        autoComplete="username"
                        withAsterisk
                        key={form.key('username')}
                        {...form.getInputProps('username')}
                    />
                    <PasswordInput
                        label="Пароль"
                        autoComplete="new-password"
                        withAsterisk
                        key={form.key('password')}
                        {...form.getInputProps('password')}
                    />
                    <PasswordInput
                        label="Подтвердите пароль"
                        autoComplete="new-password"
                        withAsterisk
                        key={form.key('confirmPassword')}
                        {...form.getInputProps('confirmPassword')}
                    />
                    <Button type="submit" loading={loading}>Зарегистрироваться</Button>
                </Stack>
            </form>
            <Text mt="md">
                Уже есть аккаунт? <Anchor component={Link} to="/login">Войти</Anchor>
            </Text>
        </Container>
    )
}

export default SignupPage