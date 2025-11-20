import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { BonusRuleFormModal } from '../components/BonusRuleFormModal';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface BonusRule {
    id: string;
    ruleName: string;
    description?: string;
    profitThresholdMin?: number;
    profitThresholdMax?: number;
    standardRatio: number;
    isActive: boolean;
}

export const SettingsPage: React.FC = () => {
    const [bonusRules, setBonusRules] = useState<BonusRule[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'bonusRules' | 'users' | 'system'>('bonusRules');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRule, setEditingRule] = useState<BonusRule | undefined>(undefined);
    const { user } = useAuth();

    useEffect(() => {
        if (user?.role !== 'ADMIN') {
            return;
        }
        fetchBonusRules();
    }, [user]);

    const fetchBonusRules = async () => {
        try {
            const response = await api.get('/bonus-rules');
            setBonusRules(response.data);
        } catch (error) {
            console.error('Failed to fetch bonus rules:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveRule = () => {
        fetchBonusRules();
        setIsModalOpen(false);
        setEditingRule(undefined);
    };

    const handleDeleteRule = async (ruleId: string) => {
        if (!window.confirm('確定要刪除此規則嗎？')) return;

        try {
            await api.delete(`/bonus-rules/${ruleId}`);
            fetchBonusRules();
        } catch (error) {
            console.error('Failed to delete rule:', error);
            alert('刪除失敗');
        }
    };

    const formatCurrency = (amount?: number) => {
        if (amount === undefined || amount === null) return 'No limit';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const formatRatio = (ratio: number) => {
        return `${(ratio * 100).toFixed(1)}%`;
    };

    if (user?.role !== 'ADMIN') {
        return (
            <Layout>
                <div className="card text-center p-xl">
                    <h2>Access Denied</h2>
                    <p className="text-muted">This page is only accessible to administrators.</p>
                </div>
            </Layout>
        );
    }

    if (loading) {
        return (
            <Layout>
                <div className="loading-container">
                    <div className="spinner"></div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <h1 className="mb-xl">系統設定</h1>

            {/* Tabs */}
            <div style={{
                borderBottom: '2px solid var(--color-border)',
                marginBottom: 'var(--spacing-xl)'
            }}>
                <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                    <button
                        className={activeTab === 'bonusRules' ? 'tab-active' : 'tab'}
                        onClick={() => setActiveTab('bonusRules')}
                    >
                        獎金規則
                    </button>
                    <button
                        className={activeTab === 'users' ? 'tab-active' : 'tab'}
                        onClick={() => setActiveTab('users')}
                    >
                        使用者
                    </button>
                    <button
                        className={activeTab === 'system' ? 'tab-active' : 'tab'}
                        onClick={() => setActiveTab('system')}
                    >
                        系統
                    </button>
                </div>
            </div>

            {/* Bonus Rules Tab */}
            {activeTab === 'bonusRules' && (
                <div>
                    <div className="flex justify-between items-center mb-lg">
                        <div>
                            <h2 style={{ marginBottom: 'var(--spacing-xs)' }}>獎金分配規則</h2>
                            <p className="text-muted">
                                定義如何根據利潤門檻分配獎金池
                            </p>
                        </div>
                        <button
                            className="btn btn-primary"
                            onClick={() => {
                                setEditingRule(undefined);
                                setIsModalOpen(true);
                            }}
                        >
                            + 新增規則
                        </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                        {bonusRules.length === 0 ? (
                            <div className="card text-center p-xl">
                                <h3 className="text-muted">尚未設定獎金規則</h3>
                                <p className="text-muted">建立您的第一個獎金規則以開始使用。</p>
                            </div>
                        ) : (
                            bonusRules.map((rule) => (
                                <div key={rule.id} className="card">
                                    <div className="flex justify-between items-start">
                                        <div style={{ flex: 1 }}>
                                            <div className="flex items-center gap-md mb-sm">
                                                <h3 style={{ marginBottom: 0, fontSize: 'var(--text-lg)' }}>
                                                    {rule.ruleName}
                                                </h3>
                                                {rule.isActive ? (
                                                    <span className="badge badge-success">啟用</span>
                                                ) : (
                                                    <span className="badge" style={{
                                                        background: 'var(--color-bg-tertiary)',
                                                        color: 'var(--color-text-muted)'
                                                    }}>
                                                        停用
                                                    </span>
                                                )}
                                            </div>

                                            {rule.description && (
                                                <p className="text-muted mb-md">{rule.description}</p>
                                            )}

                                            <div style={{
                                                display: 'grid',
                                                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                                gap: 'var(--spacing-lg)',
                                                marginTop: 'var(--spacing-md)',
                                                padding: 'var(--spacing-md)',
                                                background: 'var(--color-bg-tertiary)',
                                                borderRadius: 'var(--radius-md)'
                                            }}>
                                                <div>
                                                    <div className="text-muted text-xs mb-xs">最低利潤門檻</div>
                                                    <div className="font-semibold">
                                                        {formatCurrency(rule.profitThresholdMin)}
                                                    </div>
                                                </div>

                                                <div>
                                                    <div className="text-muted text-xs mb-xs">最高利潤門檻</div>
                                                    <div className="font-semibold">
                                                        {formatCurrency(rule.profitThresholdMax)}
                                                    </div>
                                                </div>

                                                <div>
                                                    <div className="text-muted text-xs mb-xs">員工分配比例</div>
                                                    <div className="font-bold" style={{
                                                        fontSize: 'var(--text-xl)',
                                                        color: 'var(--color-success)'
                                                    }}>
                                                        {formatRatio(Number(rule.standardRatio))}
                                                    </div>
                                                </div>

                                                <div>
                                                    <div className="text-muted text-xs mb-xs">公司分配</div>
                                                    <div className="font-bold" style={{
                                                        fontSize: 'var(--text-xl)',
                                                        color: 'var(--color-primary)'
                                                    }}>
                                                        {formatRatio(1 - Number(rule.standardRatio))}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{
                                            marginLeft: 'var(--spacing-lg)',
                                            display: 'flex',
                                            gap: 'var(--spacing-sm)'
                                        }}>
                                            <button
                                                className="btn btn-secondary btn-sm"
                                                onClick={() => {
                                                    setEditingRule(rule);
                                                    setIsModalOpen(true);
                                                }}
                                            >
                                                編輯
                                            </button>
                                            <button
                                                className="btn btn-danger btn-sm"
                                                onClick={() => handleDeleteRule(rule.id)}
                                            >
                                                刪除
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="alert alert-primary mt-xl">
                        <strong>ℹ️ 獎金規則如何運作</strong><br />
                        系統會根據合約淨利潤自動選擇符合的規則。
                        如果利潤落在規則的最低/最高門檻內，將應用該規則的分配比例來計算員工和公司獎金。
                    </div>
                </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
                <div className="card text-center p-xl">
                    <h3 className="text-muted">使用者管理 - 即將推出</h3>
                    <p className="text-muted">
                        管理使用者帳號、角色和權限。
                    </p>
                </div>
            )}

            {/* System Tab */}
            {activeTab === 'system' && (
                <div className="card text-center p-xl">
                    <h3 className="text-muted">系統設定 - 即將推出</h3>
                    <p className="text-muted">
                        設定全系統的設定和偏好。
                    </p>
                </div>
            )}

            <style>{`
        .tab {
          padding: var(--spacing-md) var(--spacing-lg);
          background: transparent;
          border: none;
          color: var(--color-text-muted);
          font-weight: var(--font-medium);
          cursor: pointer;
          border-bottom: 2px solid transparent;
          transition: all var(--transition-fast);
          margin-bottom: -2px;
        }
        .tab:hover {
          color: var(--color-text-primary);
          background: var(--color-bg-tertiary);
        }
        .tab-active {
          padding: var(--spacing-md) var(--spacing-lg);
          background: transparent;
          border: none;
          color: var(--color-primary);
          font-weight: var(--font-semibold);
          cursor: pointer;
          border-bottom: 2px solid var(--color-primary);
          margin-bottom: -2px;
        }
      `}</style>

            <BonusRuleFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={handleSaveRule}
                initialData={editingRule}
            />
        </Layout>
    );
};
