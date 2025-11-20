import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { TransactionFormModal } from '../components/TransactionFormModal';
import api from '../services/api';

interface Transaction {
    id: string;
    transactionDate: string;
    description: string;
    transactionType: string;
    amount: number;
    category?: string;
    contract: {
        id: string;
        contractNumber: string;
        name: string;
    };
    relatedContract?: {
        id: string;
        contractNumber: string;
        name: string;
    };
}

export const TransactionsPage: React.FC = () => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [typeFilter, setTypeFilter] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

    useEffect(() => {
        fetchTransactions();
    }, [typeFilter]);

    const fetchTransactions = async () => {
        try {
            const params = new URLSearchParams();
            if (typeFilter) params.append('transactionType', typeFilter);

            const response = await api.get(`/transactions?${params.toString()}`);
            setTransactions(response.data.transactions);
        } catch (error) {
            console.error('Failed to fetch transactions:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('zh-TW', {
            style: 'currency',
            currency: 'TWD',
            minimumFractionDigits: 0
        }).format(amount).replace('TWD', '$');
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('zh-TW', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const handleSave = () => {
        fetchTransactions();
        setIsModalOpen(false);
        setEditingTransaction(null);
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('確定要刪除這筆交易嗎？')) {
            try {
                await api.delete(`/transactions/${id}`);
                fetchTransactions();
            } catch (error) {
                console.error('Failed to delete transaction:', error);
            }
        }
    };

    const filteredTransactions = transactions.filter(tx => {
        const matchesSearch = searchTerm === '' ||
            tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (tx.category && tx.category.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesType = typeFilter === '' || tx.transactionType === typeFilter;
        return matchesSearch && matchesType;
    });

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
                <h1>交易記錄</h1>
                <button
                    className="btn btn-primary"
                    onClick={() => {
                        setEditingTransaction(null);
                        setIsModalOpen(true);
                    }}
                >
                    + 新增交易
                </button>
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
                            placeholder="搜尋描述或類別..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">類型</label>
                        <select
                            className="form-select"
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                        >
                            <option value="">所有類型</option>
                            <option value="INCOME">收入 (Income)</option>
                            <option value="EXPENSE">支出 (Expense)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Transactions Table */}
            <div className="card">
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>日期</th>
                                <th>類型</th>
                                <th>描述</th>
                                <th>類別</th>
                                <th>金額</th>
                                <th>關聯合約</th>
                                <th>操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTransactions.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="text-center text-muted p-xl">
                                        找不到交易記錄。
                                    </td>
                                </tr>
                            ) : (
                                filteredTransactions.map((tx) => (
                                    <tr key={tx.id}>
                                        <td>{formatDate(tx.transactionDate)}</td>
                                        <td>
                                            <span className={`badge badge-${tx.transactionType === 'INCOME' ? 'success' : 'danger'}`}>
                                                {tx.transactionType === 'INCOME' ? '收入' : '支出'}
                                            </span>
                                        </td>
                                        <td>{tx.description}</td>
                                        <td>{tx.category}</td>
                                        <td className="font-medium" style={{
                                            color: tx.transactionType === 'INCOME' ? 'var(--color-success)' : 'var(--color-danger)'
                                        }}>
                                            {tx.transactionType === 'EXPENSE' ? '-' : '+'}{formatCurrency(tx.amount)}
                                        </td>
                                        <td>
                                            {tx.contract ? (
                                                <div className="text-primary hover:underline">
                                                    {tx.contract.contractNumber}
                                                </div>
                                            ) : (
                                                <span className="text-muted">-</span>
                                            )}
                                        </td>
                                        <td>
                                            <div className="flex gap-sm">
                                                <button
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => {
                                                        setEditingTransaction(tx);
                                                        setIsModalOpen(true);
                                                    }}
                                                >
                                                    編輯
                                                </button>
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => handleDelete(tx.id)}
                                                >
                                                    刪除
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {filteredTransactions.length > 0 && (
                    <div style={{
                        marginTop: 'var(--spacing-md)',
                        textAlign: 'center',
                        color: 'var(--color-text-muted)',
                        fontSize: 'var(--text-sm)'
                    }}>
                        顯示 {filteredTransactions.length} / {transactions.length} 筆交易
                    </div>
                )}
            </div>

            {isModalOpen && (
                <TransactionFormModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleSave}
                    transactionId={editingTransaction?.id}
                />
            )}
        </Layout>
    );
};
