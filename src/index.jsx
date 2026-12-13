import { createRoot } from 'react-dom/client'
import { io } from 'socket.io-client'
import init from './init.jsx'
import './index.css'

const run = async () => {
    const socket = io()
    const vdom = await init(socket)
    createRoot(document.getElementById('root')).render(vdom)
}

run()