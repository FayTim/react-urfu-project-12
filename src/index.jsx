import './instrument.js'
import * as Sentry from '@sentry/react'
import { createRoot } from 'react-dom/client'
import { io } from 'socket.io-client'
import init from './init.jsx'

const run = async () => {
    const socket = io()
    const vdom = await init(socket)
    const root = createRoot(document.getElementById('root'), {
        onUncaughtError: Sentry.reactErrorHandler(),
        onCaughtError: Sentry.reactErrorHandler(),
        onRecoverableError: Sentry.reactErrorHandler(),
    })
    root.render(vdom)
}

run()