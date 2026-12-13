const request = async (path, token) => {
    const response = await fetch(`/api/v1/${path}`, {
        headers: { Authorization: `Bearer ${token}` },
    })

    if (!response.ok) {
        const error = new Error(`Request failed: ${response.status}`)
        error.status = response.status
        throw error
    }

    return response.json()
}

export const getChannels = (token) => request('channels', token)
export const getMessages = (token) => request('messages', token)

export const sendMessage = async (token, message) => {
    const response = await fetch('/api/v1/messages', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(message),
        signal: AbortSignal.timeout(5000),
    })

    if (!response.ok) {
        const error = new Error(`Request failed: ${response.status}`)
        error.status = response.status
        throw error
    }

    return response.json()
}

export const addMessage = (messages, message) => (
    messages.some(({ id }) => id === message.id) ? messages : [...messages, message]
)