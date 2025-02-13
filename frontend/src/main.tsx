import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';

import './globals.css';

import RootLayout from '@/layouts/root.tsx';

import Index from '@/pages/index';
import GDPRPolicy from '@/pages/gdpr-policy';
import Login from '@/pages/auth/login';
import NotFound from '@/pages/not-found';

import { useAuth } from './hooks/useAuth';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const ProtectedRoute = () => {
    const auth = useAuth();
    if (!auth.jwt) return <Navigate to="/login" />;
    return <Outlet />;
};

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<RootLayout />}>
                    <Route index element={<Index />} />
                    <Route path="gdpr-policy" element={<GDPRPolicy />} />
                    <Route path="login" element={<Login />} />
                    <Route path="*" element={<NotFound />} />
                </Route>
            </Routes>
        </BrowserRouter>
    </StrictMode>
);
