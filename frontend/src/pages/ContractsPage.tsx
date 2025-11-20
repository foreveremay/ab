import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import api from '../services/api';

interface Contract {
    id: string;
    contractNumber: string;
    name: string;
    clientName: string;
    contractTotal: number;
    status: string;
    health: string;
    contractNetProfit: number;
    isSettled: boolean;
}

export const ContractsPage: React.FC = () => {
    const [contracts, setContracts] = useState<Contract[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [healthFilter, setHealthFilter] = useState('');

    useEffect(() => {
        fetchContracts();
    }, [statusFilter, healthFilter]);

    const fetchContracts = async () => {
        try {
            const params = new URLSearchParams();
            if (statusFilter) params.append('status', statusFilter);
            if (healthFilter) params.append('health', healthFilter);

            const response = await api.get(`/contracts?${params.toString()}`);
            console.log('Contracts Data:', response.data.contracts);
            setContracts(response.data.contracts);
        } catch (error) {
            console.error('Failed to fetch contracts:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const filteredContracts = contracts.filter(contract =>
        contract.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.contractNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.clientName.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
            <div className="flex justify-between items-center mb-xl">
                <h1>合約管理</h1>
                <Link to="/contracts/new" className="btn btn-primary">
                    + 新增合約
                </Link>
            </div>

            {/* Filters */}
            <div className="card mb-lg">
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: 'var(--spacing-md)'
                }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">搜尋</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="搜尋名稱、編號或客戶..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">狀態</label>
                        <select
                            className="form-select"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="">所有狀態</option>
                            <option value="DRAFT">草稿 (Draft)</option>
                            <option value="PENDING">進行中 (Pending)</option>
                            <option value="ACTIVE">活躍 (Active)</option>
                            <option value="CLOSED">已結案 (Closed)</option>
                            <option value="SETTLED">已結算 (Settled)</option>
                        </select>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">健康度</label>
                        <select
                            className="form-select"
                            value={healthFilter}
                            onChange={(e) => setHealthFilter(e.target.value)}
                        >
                            <option value="">所有健康等級</option>
                            <option value="GREEN">🟢 良好 (Green)</option>
                            <option value="YELLOW">🟡 注意 (Yellow)</option>
                            <option value="RED">🔴 危險 (Red)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Contracts Table */}
            <div className="card">
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>合約編號</th>
                                <th>名稱</th>
                                <th>客戶</th>
                                <th>合約總額</th>
                                <th>淨利潤</th>
                                <th>健康度</th>
                                <th>狀態</th>
                                <th>操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredContracts.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="text-center text-muted p-xl">
                                        找不到合約。立即創建您的第一份合約！
                                    </td>
                                </tr>
                            ) : (
                                filteredContracts.map((contract) => (
                                    <tr key={contract.id}>
                                        <td className="font-medium">{contract.contractNumber}</td>
                                        <td>{contract.name}</td>
                                        <td className="text-muted">{contract.clientName}</td>
                                        <td>{formatCurrency(Number(contract.contractTotal))}</td>
                                        <td className="font-semibold" style={{
                                            color: contract.contractNetProfit >= 0 ? 'var(--color-success)' : 'var(--color-danger)'
                                        }}>
                                            {formatCurrency(Number(contract.contractNetProfit))}
                                            {contract.isSettled && (
                                                <span className="text-xs text-muted" style={{ marginLeft: '4px' }}>
                                                    🔒
                                                </span>
                                            )}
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
                                        <td>
                                            <Link
                                                to={`/contracts/${contract.id}`}
                                                className="btn btn-secondary btn-sm"
                                            >
                                                查看
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {filteredContracts.length > 0 && (
                    <div style={{
                        marginTop: 'var(--spacing-md)',
                        textAlign: 'center',
                        color: 'var(--color-text-muted)',
                        fontSize: 'var(--text-sm)'
                    }}>
                        顯示 {filteredContracts.length} / {contracts.length} 筆合約
                    </div>
                )}
            </div>
        </Layout>
    );
};
