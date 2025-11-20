import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { TransactionFormModal } from '../components/TransactionFormModal';
import { SettlementHistoryModal, Settlement } from '../components/SettlementHistoryModal';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface ContractDetail {
    id: string;
    contractNumber: string;
    name: string;
    clientName: string;
    description?: string;
    contractTotal: number;
    status: string;
    health: string;
    isSettled: boolean;
    settledAt?: string;
}

interface Metrics {
    rBase: number;
    totalIncome: number;
    totalExpense: number;
    unallocatedGrossProfit: number;
    unallocatedNetProfit: number;
    contractGrossProfit: number;
    contractNetProfit: number;
    bonusPool: number;
    companyBonus: number;
    employeeBonus: number;
}

interface Transaction {
    id: string;
    transactionDate: string;
    transactionType: 'INCOME' | 'EXPENSE' | 'REFUND';
    amount: number;
    description: string;
    category: string;
}

export const ContractDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [contract, setContract] = useState<ContractDetail | null>(null);
    const [metrics, setMetrics] = useState<Metrics | null>(null);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [settlements, setSettlements] = useState<Settlement[]>([]);
    const [loading, setLoading] = useState(true);
    const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

    useEffect(() => {
        fetchContractData();
    }, [id]);

    const fetchContractData = async () => {
        try {
            const [contractRes, transactionsRes] = await Promise.all([
                api.get(`/contracts/${id}`),
                api.get(`/transactions?contractId=${id}`)
            ]);

            setContract(contractRes.data.contract);
            setMetrics(contractRes.data.metrics);
            setSettlements(contractRes.data.settlements || []);
            setTransactions(transactionsRes.data.transactions);
        } catch (error) {
            console.error('Failed to fetch contract data:', error);
            // navigate('/contracts'); // Don't redirect immediately on error for debugging
        } finally {
            setLoading(false);
        }
    };

    const handleTransactionSaved = () => {
        fetchContractData();
        setIsTransactionModalOpen(false);
        setEditingTransaction(null);
    };

    const handleDeleteTransaction = async (transactionId: string) => {
        if (!window.confirm('確定要刪除此交易嗎？此操作無法撤銷。')) return;

        try {
            await api.delete(`/transactions/${transactionId}`);
            fetchContractData();
        } catch (error) {
            console.error('Failed to delete transaction:', error);
            alert('刪除交易失敗');
        }
    };

    const handleStatusChange = async (newStatus: string) => {
        if (!contract) return;
        if (!window.confirm(`確定要將合約狀態更改為 ${newStatus} 嗎？`)) return;

        try {
            await api.post(`/contracts/${id}/transition`, { newStatus });
            fetchContractData();
        } catch (error) {
            console.error('Failed to update contract status:', error);
            alert('更新合約狀態失敗');
        }
    };

    const handleToggleSettlement = async () => {
        if (!contract) return;

        const isLocking = !contract.isSettled;
        const confirmMsg = isLocking
            ? '確定要鎖定此合約嗎？這將凍結所有財務指標與獎金計算。'
            : '確定要解鎖此合約嗎？這將允許新增交易並影響財務指標。';

        if (!window.confirm(confirmMsg)) return;

        let unlockReason = '';
        if (!isLocking) {
            const reason = window.prompt('請輸入解鎖原因：');
            if (!reason) return;
            unlockReason = reason;
        }

        try {
            if (isLocking) {
                await api.post(`/contracts/${id}/settle`);
            } else {
                await api.post(`/contracts/${id}/unlock`, { reason: unlockReason });
            }
            fetchContractData();
        } catch (error) {
            console.error(`Failed to ${isLocking ? 'lock' : 'unlock'} settlement:`, error);
            alert(`${isLocking ? '鎖定' : '解鎖'}失敗`);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('zh-TW', {
            style: 'currency',
            currency: 'TWD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount).replace('TWD', '$');
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('zh-TW');
    };

    if (loading) {
        return (
            <Layout>
                <div className="loading-container">
                    <div className="spinner"></div>
                </div>
            </Layout>
        );
    }

    if (!contract || !metrics) {
        return (
            <Layout>
                <div className="text-center py-xl">
                    <h2>找不到合約</h2>
                    <Link to="/contracts" className="btn btn-primary mt-md">返回合約列表</Link>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            {/* Header */}
            <div className="flex justify-between items-center mb-xl">
                <div>
                    <div className="flex items-center gap-md mb-sm">
                        <Link to="/contracts" className="text-muted hover:text-primary mr-sm">
                            ← 返回列表
                        </Link>
                        <h1 style={{ marginBottom: 0 }}>{contract.name}</h1>
                        <span className={`badge badge-${contract.status === 'SETTLED' ? 'success' :
                            contract.status === 'ACTIVE' ? 'primary' :
                                contract.status === 'CLOSED' ? 'warning' : 'default'
                            }`}>
                            {contract.status}
                        </span>
                        {user?.role === 'ADMIN' && !contract.isSettled && (
                            <select
                                className="form-select form-select-sm ml-sm"
                                style={{ width: 'auto', display: 'inline-block', marginLeft: '8px' }}
                                value={contract.status}
                                onChange={(e) => handleStatusChange(e.target.value)}
                            >
                                <option value="DRAFT">DRAFT</option>
                                <option value="ACTIVE">ACTIVE</option>
                                <option value="CLOSED">CLOSED</option>
                                <option value="TERMINATED">TERMINATED</option>
                            </select>
                        )}
                        <div className={`health-indicator health-${contract.health.toLowerCase()}`}>
                            <span className="health-dot"></span>
                            {contract.health}
                        </div>
                        {contract.isSettled && (
                            <span className="badge badge-success">🔒 已結算</span>
                        )}
                    </div>
                </div>

                <div className="flex gap-md">
                    {user?.role === 'ADMIN' && (
                        <button
                            onClick={handleToggleSettlement}
                            className={`btn ${contract.isSettled ? 'btn-secondary' : 'btn-warning'}`}
                        >
                            {contract.isSettled ? '🔓 解鎖結算' : '🔒 鎖定結算'}
                        </button>
                    )}
                    <button
                        className="btn btn-secondary"
                        onClick={() => setIsHistoryModalOpen(true)}
                    >
                        歷史記錄
                    </button>
                    <Link to={`/contracts/${id}/edit`} className="btn btn-secondary">
                        編輯合約
                    </Link>
                </div>
            </div>

            {/* Contract Info Cards */}
            <div className="card mb-lg">
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 'var(--spacing-lg)'
                }}>
                    <div>
                        <div className="text-muted text-sm mb-xs">合約編號</div>
                        <div className="font-medium">{contract.contractNumber}</div>
                    </div>
                    <div>
                        <div className="text-muted text-sm mb-xs">客戶名稱</div>
                        <div className="font-medium">{contract.clientName}</div>
                    </div>
                    <div>
                        <div className="text-muted text-sm mb-xs">合約總額</div>
                        <div className="font-semibold text-lg" style={{ color: 'var(--color-primary)' }}>
                            {formatCurrency(Number(contract.contractTotal))}
                        </div>
                    </div>
                    <div>
                        <div className="text-muted text-sm mb-xs">狀態</div>
                        <div className="font-medium">{contract.status}</div>
                    </div>
                </div>
                {contract.description && (
                    <div className="mt-lg pt-lg border-t">
                        <div className="text-muted text-sm mb-xs">描述</div>
                        <p style={{ marginBottom: 0 }}>{contract.description}</p>
                    </div>
                )}
            </div>

            {/* Financial Metrics */}
            <div className="card mb-lg">
                <h3 className="mb-lg">財務指標</h3>

                {/* R_Base & Totals */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 'var(--spacing-md)',
                    marginBottom: 'var(--spacing-xl)'
                }}>
                    <div style={{
                        padding: 'var(--spacing-md)',
                        background: 'var(--color-bg-tertiary)',
                        borderRadius: 'var(--radius-md)'
                    }}>
                        <div className="text-muted text-xs mb-xs">R_Base (基礎收入)</div>
                        <div className="font-bold text-xl" style={{ color: 'var(--color-primary)' }}>
                            {formatCurrency(metrics.rBase)}
                        </div>
                    </div>
                    <div style={{
                        padding: 'var(--spacing-md)',
                        background: 'var(--color-success-light)',
                        borderRadius: 'var(--radius-md)'
                    }}>
                        <div className="text-muted text-xs mb-xs">總收入</div>
                        <div className="font-semibold text-lg" style={{ color: 'var(--color-success)' }}>
                            {formatCurrency(metrics.totalIncome)}
                        </div>
                    </div>
                    <div style={{
                        padding: 'var(--spacing-md)',
                        background: 'var(--color-danger-light)',
                        borderRadius: 'var(--radius-md)'
                    }}>
                        <div className="text-muted text-xs mb-xs">總支出</div>
                        <div className="font-semibold text-lg" style={{ color: 'var(--color-danger)' }}>
                            {formatCurrency(metrics.totalExpense)}
                        </div>
                    </div>
                </div>

                {/* Four Key Profit Metrics */}
                <h4 className="mb-md" style={{ fontSize: 'var(--text-lg)' }}>四大核心利潤指標</h4>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: 'var(--spacing-lg)'
                }}>
                    <div className="card" style={{
                        background: 'var(--color-bg-tertiary)',
                        border: '2px solid var(--color-primary)'
                    }}>
                        <div className="text-muted text-sm mb-xs">未分配毛利</div>
                        <div className="font-bold text-2xl" style={{
                            color: metrics.unallocatedGrossProfit >= 0 ? 'var(--color-success)' : 'var(--color-danger)'
                        }}>
                            {formatCurrency(metrics.unallocatedGrossProfit)}
                        </div>
                    </div>
                    <div className="card" style={{
                        background: 'var(--color-bg-tertiary)',
                        border: '2px solid var(--color-primary)'
                    }}>
                        <div className="text-muted text-sm mb-xs">未分配淨利</div>
                        <div className="font-bold text-2xl" style={{
                            color: metrics.unallocatedNetProfit >= 0 ? 'var(--color-success)' : 'var(--color-danger)'
                        }}>
                            {formatCurrency(metrics.unallocatedNetProfit)}
                        </div>
                    </div>
                    <div className="card" style={{
                        background: 'var(--color-bg-tertiary)',
                        border: '2px solid var(--color-success)'
                    }}>
                        <div className="text-muted text-sm mb-xs">合約毛利</div>
                        <div className="font-bold text-2xl" style={{
                            color: metrics.contractGrossProfit >= 0 ? 'var(--color-success)' : 'var(--color-danger)'
                        }}>
                            {formatCurrency(metrics.contractGrossProfit)}
                        </div>
                    </div>
                    <div className="card" style={{
                        background: 'var(--color-bg-tertiary)',
                        border: '2px solid var(--color-success)'
                    }}>
                        <div className="text-muted text-sm mb-xs">合約淨利</div>
                        <div className="font-bold text-2xl" style={{
                            color: metrics.contractNetProfit >= 0 ? 'var(--color-success)' : 'var(--color-danger)'
                        }}>
                            {formatCurrency(metrics.contractNetProfit)}
                        </div>
                    </div>
                </div>
            </div>

            {/* Bonus Calculations */}
            <div className="card mb-lg">
                <h3 className="mb-lg">獎金池與分配</h3>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: 'var(--spacing-lg)'
                }}>
                    <div style={{
                        padding: 'var(--spacing-lg)',
                        background: 'var(--color-warning-light)',
                        borderRadius: 'var(--radius-lg)'
                    }}>
                        <div className="text-muted text-sm mb-xs">獎金池總額</div>
                        <div className="font-bold text-2xl" style={{ color: 'var(--color-warning)' }}>
                            {formatCurrency(metrics.bonusPool)}
                        </div>
                    </div>
                    <div style={{
                        padding: 'var(--spacing-lg)',
                        background: 'var(--color-primary-light)',
                        borderRadius: 'var(--radius-lg)'
                    }}>
                        <div className="text-muted text-sm mb-xs">公司分紅</div>
                        <div className="font-bold text-2xl" style={{ color: 'var(--color-primary)' }}>
                            {formatCurrency(metrics.companyBonus)}
                        </div>
                    </div>
                    <div style={{
                        padding: 'var(--spacing-lg)',
                        background: 'var(--color-success-light)',
                        borderRadius: 'var(--radius-lg)'
                    }}>
                        <div className="text-muted text-sm mb-xs">員工分紅</div>
                        <div className="font-bold text-2xl" style={{ color: 'var(--color-success)' }}>
                            {formatCurrency(metrics.employeeBonus)}
                        </div>
                    </div>
                </div>
            </div>

            {contract.isSettled && (
                <div className="alert alert-success mb-lg">
                    <strong>🔒 合約已結算</strong><br />
                    此合約已結算。利潤和獎金指標已鎖定，無法因新交易而更改。
                    {contract.settledAt && ` 結算日期：${formatDate(contract.settledAt)}`}
                </div>
            )}

            {/* Transactions List */}
            <div className="card">
                <div className="flex justify-between items-center mb-lg">
                    <h3>交易記錄</h3>
                    {!contract.isSettled && (
                        <button
                            className="btn btn-primary"
                            onClick={() => {
                                setEditingTransaction(null);
                                setIsTransactionModalOpen(true);
                            }}
                        >
                            + 新增交易
                        </button>
                    )}
                </div>

                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>日期</th>
                                <th>類型</th>
                                <th>描述</th>
                                <th>類別</th>
                                <th>金額</th>
                                {!contract.isSettled && <th>操作</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center text-muted p-xl">
                                        尚無交易記錄
                                    </td>
                                </tr>
                            ) : (
                                transactions.map((tx) => (
                                    <tr key={tx.id}>
                                        <td>{formatDate(tx.transactionDate)}</td>
                                        <td>
                                            <span className={`badge badge-${tx.transactionType === 'INCOME' ? 'success' :
                                                tx.transactionType === 'EXPENSE' ? 'danger' : 'warning'
                                                }`}>
                                                {tx.transactionType === 'INCOME' ? '收入' :
                                                    tx.transactionType === 'EXPENSE' ? '支出' :
                                                        tx.transactionType === 'REFUND' ? '退款' : tx.transactionType}
                                            </span>
                                        </td>
                                        <td>{tx.description}</td>
                                        <td>{tx.category}</td>
                                        <td className="font-medium" style={{
                                            color: tx.transactionType === 'INCOME' ? 'var(--color-success)' : 'var(--color-danger)'
                                        }}>
                                            {tx.transactionType === 'EXPENSE' ? '-' : (tx.amount > 0 ? '+' : '')}{formatCurrency(tx.amount)}
                                        </td>
                                        {!contract.isSettled && (
                                            <td>
                                                <div className="flex gap-sm">
                                                    <button
                                                        className="btn btn-secondary btn-sm"
                                                        onClick={() => {
                                                            setEditingTransaction(tx);
                                                            setIsTransactionModalOpen(true);
                                                        }}
                                                    >
                                                        編輯
                                                    </button>
                                                    <button
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() => handleDeleteTransaction(tx.id)}
                                                    >
                                                        刪除
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isTransactionModalOpen && (
                <TransactionFormModal
                    isOpen={isTransactionModalOpen}
                    onClose={() => setIsTransactionModalOpen(false)}
                    onSuccess={handleTransactionSaved}
                    contractId={id!}
                    transactionId={editingTransaction?.id}
                />
            )}

            <SettlementHistoryModal
                isOpen={isHistoryModalOpen}
                onClose={() => setIsHistoryModalOpen(false)}
                settlements={settlements}
            />
        </Layout>
    );
};
