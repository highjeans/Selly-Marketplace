import { BrowserRouter, Route, Routes } from 'react-router';

import RootLayout from './layouts/root.tsx';

import Index from './pages/index';
import GDPRPolicy from './pages/gdpr-policy';

import Login from './pages/auth/login';
import SignUp from './pages/auth/signup';
import SignUpSuccess from './pages/auth/signup-success';
import SignUpActivate from './pages/auth/signup-activate';
import ForgotPassword from './pages/auth/forgot-password';
import ForgotPasswordSuccess from './pages/auth/forgot-password-success';

import NotFound from './pages/not-found';
import ProtectedRoute from './components/ProtectedRoute';
import MessagesLayout from './layouts/messages';
import EmptyMessage from './pages/messages/empty.tsx';
import MessageView from './pages/messages/message.tsx';
import NewMessage from './pages/messages/new.tsx';

function Router() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<RootLayout />}>
                    <Route index element={<Index />} />
                    <Route path="gdpr-policy" element={<GDPRPolicy />} />

                    <Route path="login" element={<Login />} />

                    <Route path="signup">
                        <Route index element={<SignUp />} />
                        <Route path="success" element={<SignUpSuccess />} />
                        <Route path="activate" element={<SignUpActivate />} />
                    </Route>

                    <Route path="forgot-password">
                        <Route index element={<ForgotPassword />} />
                        <Route
                            path="success"
                            element={<ForgotPasswordSuccess />}
                        />
                    </Route>

                    <Route path="*" element={<NotFound />} />
                    <Route element={<ProtectedRoute />}>
                        <Route path="protected" element={<Index />} />
                        <Route path="messages" element={<MessagesLayout />}>
                            <Route path="new" element={<NewMessage />} />
                            <Route path=":recepientId" element={<MessageView />} />
                            <Route index element={<EmptyMessage />}/>
                        </Route>
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default Router;
