import React from 'react';
import { Navbar } from '../components/Navbar';

interface LayoutProps {
    children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <main style={{ flex: 1, padding: 'var(--spacing-xl) 0' }}>
                <div className="container">
                    {children}
                </div>
            </main>
            <footer style={{
                background: 'var(--color-bg-secondary)',
                borderTop: '1px solid var(--color-border)',
                padding: 'var(--spacing-lg) 0',
                textAlign: 'center',
                color: 'var(--color-text-muted)',
                fontSize: 'var(--text-sm)'
            }}>
                <div className="container">
                    © 2025 個人商業管理系統。為個人創業者用心打造 ❤️。
                </div>
            </footer>
        </div>
    );
};
