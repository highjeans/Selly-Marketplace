import { useAuth } from '@/hooks/useAuth';
import SwaggerUI from 'swagger-ui-react';
import 'swagger-ui-react/swagger-ui.css';
import { Navigate } from 'react-router';
import spec from '@/lib/openapi.json';

export default function SwaggerUIPage() {
    const { user } = useAuth();
    if (!user?.roles.includes('ROLE_ADMIN')) return <Navigate to={'/'} />;

    return <SwaggerUI spec={spec} />;
}
