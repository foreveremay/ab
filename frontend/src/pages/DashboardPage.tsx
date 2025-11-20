import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import api from '../services/api';

interface DashboardSummary {
    totalRevenue: number;
    totalCosts: number;
    totalNetProfit: number;
    statusDistribution: Array<{ status: string; _count: { status: number } }>;
    healthDistribution: Array<{ health: string; _count: { health: number } }>;
    pendingTasksCount: number;
}

interface TopContract {
    id: string;
    contractNumber: string;
    name: string;
    clientName: string;
    contractNetProfit: number;
    health: string;
    status: string;
}

export const DashboardPage: React.FC = () => {
    const [summary, setSummary] = useState<DashboardSummary | null>(null);
    const [topContracts, setTopContracts] = useState<TopContract[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [summaryRes, topContractsRes] = await Promise.all([
                    api.get<DashboardSummary>('/dashboard/summary'),
                    api.get<TopContract[]>('/dashboard/top-contracts?limit=5')
                ]);
                setSummary(summaryRes.data);
                setTopContracts(topContractsRes.data);
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <Layout>
                <div className="loading-container">
                    <div className="spinner"></div>
                </div>
            </Layout>
        );
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const getHealthColor = (health: string) => {
        switch (health) {
            case 'GREEN': return 'var(--color-health-green)';
            case 'YELLOW': return 'var(--color-health-yellow)';
            case 'RED': return 'var(--color-health-red)';
            default: return 'var(--color-text-muted)';
        }
    };

    return (
        <Layout>
            <h1 className="mb-xl">儀表板</h1>

            {/* KPI Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: 'var(--spacing-lg)',
                marginBottom: 'var(--spacing-2xl)'
            }}>
                <div className="card">
                    <div className="text-muted text-sm mb-sm">總收入</div>
                    <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 'var(--font-bold)', color: 'var(--color-success)' }}>
                        {formatCurrency(summary?.totalRevenue || 0)}
                    </div>
                </div>

                <div className="card">
                    <div className="text-muted text-sm mb-sm">總成本</div>
                    <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 'var(--font-bold)', color: 'var(--color-danger)' }}>
                        {formatCurrency(summary?.totalCosts || 0)}
                    </div>
                </div>

                <div className="card">
                    <div className="text-muted text-sm mb-sm">淨利潤</div>
                    <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 'var(--font-bold)', color: 'var(--color-primary)' }}>
                        {formatCurrency(summary?.totalNetProfit || 0)}
                    </div>
                </div>

                <div className="card">
                    <div className="text-muted text-sm mb-sm">待處理任務</div>
                    <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 'var(--font-bold)' }}>
                        {summary?.pendingTasksCount || 0}
                    </div>
                </div>
            </div>

            {/* Top Contracts */}
            <div className="card mb-xl">
                <h2 className="mb-lg">淨利潤前 5 名合約</h2>
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>合約編號</th>
                                <th>名稱</th>
                                <th>客戶</th>
                                <th>淨利潤</th>
                                <th>健康度</th>
                                <th>狀態</th>
                            </tr>
                        </thead>
                        <tbody>
                            {topContracts.map((contract) => (
                                <tr key={contract.id}>
                                    <td className="font-medium">{contract.contractNumber}</td>
                                    <td>{contract.name}</td>
                                    <td className="text-muted">{contract.clientName}</td>
                                    <td className="font-semibold" style={{
                                        color: contract.contractNetProfit >= 0 ? 'var(--color-success)' : 'var(--color-danger)'
                                    }}>
                                        {formatCurrency(Number(contract.contractNetProfit))}
                                    </td>
                                    <td>
                                        <div className={`health-indicator health-${contract.health.toLowerCase()}`}>
                                            <span className="health-dot"></span>
                                            {contract.health}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`badge badge-${contract.status === 'SETTLED' ? 'success' :
                                            contract.status === 'ACTIVE' ? 'primary' :
                                                contract.status === 'CLOSED' ? 'warning' : 'default'
                                            }`}>
                                            {contract.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Status & Health Distribution */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 'var(--spacing-lg)'
            }}>
                <div className="card">
                    <h3 className="mb-lg">合約狀態分佈</h3>
                    {summary?.statusDistribution.map((item) => (
                        <div key={item.status} className="flex justify-between items-center mb-md">
                            <span className="font-medium">{item.status}</span>
                            <span className="badge badge-primary">{item._count.status}</span>
                        </div>
                    ))}
                </div>

                <div className="card">
                    <h3 className="mb-lg">健康度分佈</h3>
                    {summary?.healthDistribution.map((item) => (
                        <div key={item.health} className="flex justify-between items-center mb-md">
                            <div className={`health-indicator health-${item.health.toLowerCase()}`}>
                                <span className="health-dot"></span>
                                <span className="font-medium">{item.health}</span>
                            </div>
                            <span className="badge" style={{
                                background: `${getHealthColor(item.health)}20`,
                                color: getHealthColor(item.health)
                            }}>
                                {item._count.health}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </Layout>
    );
};
