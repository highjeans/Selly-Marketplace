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

import ReviewsPage from '@/pages/Reviewpage/ReviewsPage';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<RootLayout />}>
                        <Route index element={<Index />} />
                        <Route path="gdpr-policy" element={<GDPRPolicy />} />

                        <Route path="login" element={<Login />} />

                        <Route path="signup">
                            <Route index element={<SignUp />} />
                            <Route path="success" element={<SignUpSuccess />} />
                        </Route>

                        <Route path="reviews" element={<ReviewsPage />} />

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
                        </Route>
                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    </StrictMode>
);
