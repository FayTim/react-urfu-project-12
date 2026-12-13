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