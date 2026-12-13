import { Navigate } from 'react-router'
import useAuthStore from '../store/auth.js'

const HomePage = () => {
    const token = useAuthStore((state) => state.token)

    if (!token) {
        return <Navigate to="/login" replace />
    }

    return <h1>Чат</h1>
}

export default HomePage