import { createContext, useState } from 'react';

const ThemeContext = createContext<{
    mode: 'normal' | 'high-contrast';
    toggle: () => void;
}>({
    mode: 'normal',
    toggle: () => {},
});

const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
    const [mode, setMode] = useState<'normal' | 'high-contrast'>(
        (localStorage.getItem('theme') || 'normal') as
            | 'normal'
            | 'high-contrast'
    );

    const toggle = () => {
        const next = mode === 'normal' ? 'high-contrast' : 'normal';
        setMode(next);
        localStorage.setItem('theme', next);
    };

    return (
        <ThemeContext.Provider
            value={{
                mode,
                toggle,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
};

export { ThemeContext };
export default ThemeProvider;
