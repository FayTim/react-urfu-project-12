import { notifications } from '@mantine/notifications'

export const notifySuccess = (message) => notifications.show({ color: 'green', message })

export const notifyError = (message, options) => notifications.show({ color: 'red', message, ...options })

export const hideNotification = (id) => notifications.hide(id)