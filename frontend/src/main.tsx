import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { BrowserRouter, Route, Routes } from 'react-router';

import './globals.css';

import RootLayout from '@/layouts/root.tsx';
import AuthProvider from './providers/AuthProvider';

import Index from '@/pages/index';
import GDPRPolicy from '@/pages/gdpr-policy';

import Login from '@/pages/auth/login';
import SignUp from '@/pages/auth/signup';
import SignUpSuccess from '@/pages/auth/signup-success';
import ForgotPassword from './pages/auth/forgot-password';
import ForgotPasswordSuccess from './pages/auth/forgot-password-success';

import NotFound from '@/pages/not-found';

import ProtectedRoute from './components/ProtectedRoute';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<RootLayout />}>
                        <Route index element={<Index />} />
                        <Route path="gdpr-policy" element={<GDPRPolicy />} />

                        <Route path="login" element={<Login />} />
                        <Route path="signup" element={<SignUp />} />
                        <Route
                            path="signup/success"
                            element={<SignUpSuccess />}
                        />
                        <Route
                            path="forgot-password"
                            element={<ForgotPassword />}
                        />
                        <Route
                            path="forgot-password/success"
                            element={<ForgotPasswordSuccess />}
                        />

                        <Route path="*" element={<NotFound />} />
                        <Route element={<ProtectedRoute />}>
                            <Route path="protected" element={<Index />} />
                        </Route>
                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    </StrictMode>
);
