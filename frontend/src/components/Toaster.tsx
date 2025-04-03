import { Toaster as _Toaster } from 'react-hot-toast';

export default function Toaster() {
    return (
        <_Toaster
            position="top-right"
            toastOptions={{
                style: {
                    backgroundColor: 'var(--color-primary-3)',
                    color: 'var(--color-secondary-1)',
                },
                iconTheme: {
                    primary: 'var(--color-primary-2)',
                    secondary: 'var(--color-primary-4)',
                },
            }}
        />
    );
}
