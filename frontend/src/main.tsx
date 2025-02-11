import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';

import './globals.css';

import RootLayout from './layouts/Root.tsx';

import Index from './pages/Index.tsx';
import NotFound from './pages/NotFound.tsx';
import GDPRPolicy from './pages/GDPRPolicy.tsx';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<RootLayout />}>
                    <Route index element={<Index />} />
                    <Route path="gdpr-policy" element={<GDPRPolicy />} />
                    <Route path="*" element={<NotFound />} />
                </Route>
            </Routes>
        </BrowserRouter>
    </StrictMode>
);
