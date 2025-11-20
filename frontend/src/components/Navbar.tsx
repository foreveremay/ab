import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const Navbar: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav style={{
            background: 'var(--color-bg-secondary)',
            borderBottom: '1px solid var(--color-border)',
            padding: 'var(--spacing-md) 0',
            boxShadow: 'var(--shadow-sm)'
        }}>
            <div className="container flex items-center justify-between">
                <div className="flex items-center gap-lg">
                    <Link to="/" style={{
                        fontSize: 'var(--text-xl)',
                        fontWeight: 'var(--font-bold)',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        textDecoration: 'none'
                    }}>
                        個人商業管理
                    </Link>

                    <div className="flex gap-md">
                        <Link to="/" className="nav-link">儀表板</Link>
                        <Link to="/contracts" className="nav-link">合約管理</Link>
                        <Link to="/transactions" className="nav-link">交易記錄</Link>
                        <Link to="/tasks" className="nav-link">任務中心</Link>
                        {user?.role === 'ADMIN' && (
                            <Link to="/settings" className="nav-link">系統設定</Link>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-md">
                    <div className="text-sm">
                        <div className="font-medium">{user?.fullName}</div>
                        <div className="text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                            {user?.role}
                        </div>
                    </div>
                    <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                        登出
                    </button>
                </div>
            </div>

            <style>{`
        .nav-link {
          color: var(--color-text-secondary);
          font-weight: var(--font-medium);
          padding: var(--spacing-sm) var(--spacing-md);
          border-radius: var(--radius-md);
          transition: all var(--transition-fast);
        }
        .nav-link:hover {
          color: var(--color-text-primary);
          background: var(--color-bg-tertiary);
        }
      `}</style>
        </nav>
    );
};
