import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';

import './globals.css';

import RootLayout from '@/layouts/Root.tsx';

import IndexPage from '@/pages/Index.tsx';
import GDPRPolicyPage from '@/pages/GDPRPolicy.tsx';

import LoginPage from './pages/auth/Login';

import NotFoundPage from '@/pages/NotFound.tsx';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<RootLayout />}>
                    <Route index element={<IndexPage />} />

                    <Route path="gdpr-policy" element={<GDPRPolicyPage />} />

                    <Route path="login" element={<LoginPage />} />

                    <Route path="*" element={<NotFoundPage />} />
                </Route>
            </Routes>
        </BrowserRouter>
    </StrictMode>
);
