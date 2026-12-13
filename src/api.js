const request = async (path, token, { method = 'GET', body } = {}) => {
    const response = await fetch(`/api/v1/${path}`, {
        method,
        headers: {
            Authorization: `Bearer ${token}`,
            ...(body && { 'Content-Type': 'application/json' }),
        },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(5000),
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
export const sendMessage = (token, body) => request('messages', token, { method: 'POST', body })
export const createChannel = (token, name) => request('channels', token, { method: 'POST', body: { name } })
export const renameChannel = (token, id, name) => request(`channels/${id}`, token, { method: 'PATCH', body: { name } })
export const removeChannel = (token, id) => request(`channels/${id}`, token, { method: 'DELETE' })

export const addMessage = (messages, message) => (
    messages.some(({ id }) => id === message.id) ? messages : [...messages, message]
)