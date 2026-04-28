'use client';

import { useState } from 'react';

type Theme = 'dark' | 'light';

function readThemeFromDOM(): Theme {
    if ( typeof document === 'undefined' ) return 'dark';
    const t = document.documentElement.dataset.theme;
    return t === 'light' ? 'light' : 'dark';
}

export default function ThemeToggle() {
    const [theme, setTheme] = useState<Theme>( readThemeFromDOM );

    function toggle() {
        const next: Theme = theme === 'dark' ? 'light' : 'dark';
        setTheme( next );
        document.documentElement.dataset.theme = next;
        localStorage.setItem( 'theme', next );
    }

    return (
        <button
            onClick={toggle}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            suppressHydrationWarning
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-darkline bg-surface2 text-mist hover:text-neon hover:border-neon transition-colors duration-150 cursor-pointer"
        >
            {theme === 'dark' ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
            ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
            )}
        </button>
    );
}

