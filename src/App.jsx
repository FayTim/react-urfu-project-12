import { BrowserRouter, Routes, Route } from 'react-router'
import { Box, Flex } from '@mantine/core'
import Header from './components/Header.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

const App = ({ socket }) => (
    <BrowserRouter>
        <Flex direction="column" h="100dvh">
            <Header />
            <Box flex={1} mih={0} style={{ overflowY: 'auto' }}>
                <Routes>
                    <Route path="/" element={<HomePage socket={socket} />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/signup" element={<SignupPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </Box>
        </Flex>
    </BrowserRouter>
)

export default App