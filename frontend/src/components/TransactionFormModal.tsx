import React, { useState, useEffect } from 'react';
import api from '../services/api';

interface TransactionFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    contractId?: string;
    transactionId?: string;
}

interface Contract {
    id: string;
    contractNumber: string;
    name: string;
}

export const TransactionFormModal: React.FC<TransactionFormModalProps> = ({
    isOpen,
    onClose,
    onSuccess,
    contractId,
    transactionId
}) => {
    const [contracts, setContracts] = useState<Contract[]>([]);
    const [formData, setFormData] = useState({
        contractId: contractId || '',
        transactionDate: new Date().toISOString().split('T')[0],
        description: '',
        transactionType: 'INCOME',
        amount: '',
        category: '',
        relatedContractId: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            fetchContracts();
            if (transactionId) {
                fetchTransaction();
            }
        }
    }, [isOpen, transactionId]);

    const fetchContracts = async () => {
        try {
            const response = await api.get('/contracts');
            setContracts(response.data.contracts);
        } catch (err) {
            console.error('Failed to fetch contracts:', err);
        }
    };

    const fetchTransaction = async () => {
        try {
            const response = await api.get(`/transactions/${transactionId}`);
            const txn = response.data;
            setFormData({
                contractId: txn.contractId,
                transactionDate: txn.transactionDate.split('T')[0],
                description: txn.description,
                transactionType: txn.transactionType,
                amount: txn.amount.toString(),
                category: txn.category || '',
                relatedContractId: txn.relatedContractId || ''
            });
        } catch (err) {
            console.error('Failed to fetch transaction:', err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const payload = {
                ...formData,
                amount: parseFloat(formData.amount),
                category: formData.category || undefined,
                relatedContractId: formData.relatedContractId || undefined
            };

            if (transactionId) {
                await api.put(`/transactions/${transactionId}`, payload);
            } else {
                await api.post('/transactions', payload);
            }

            onSuccess();
            handleClose();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to save transaction');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setFormData({
            contractId: contractId || '',
            transactionDate: new Date().toISOString().split('T')[0],
            description: '',
            transactionType: 'INCOME',
            amount: '',
            category: '',
            relatedContractId: ''
        });
        setError('');
        onClose();
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const needsRelatedContract =
        formData.transactionType === 'CROSS_CONTRACT_TRANSFER';

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={handleClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 style={{ marginBottom: 0 }}>
                        {transactionId ? '編輯交易' : '新增交易'}
                    </h2>
                    <button
                        onClick={handleClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            fontSize: 'var(--text-2xl)',
                            cursor: 'pointer',
                            color: 'var(--color-text-muted)',
                            padding: 0
                        }}
                    >
                        ×
                    </button>
                </div>

                <div className="modal-body">
                    {error && (
                        <div className="alert alert-danger mb-lg">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label" htmlFor="contractId">
                                關聯合約 *
                            </label>
                            <select
                                id="contractId"
                                name="contractId"
                                className="form-select"
                                value={formData.contractId}
                                onChange={handleChange}
                                required
                                disabled={!!contractId}
                            >
                                <option value="">選擇合約</option>
                                {contracts.map(contract => (
                                    <option key={contract.id} value={contract.id}>
                                        {contract.contractNumber} - {contract.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="transactionDate">
                                交易日期 *
                            </label>
                            <input
                                id="transactionDate"
                                name="transactionDate"
                                type="date"
                                className="form-input"
                                value={formData.transactionDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="transactionType">
                                交易類型 *
                            </label>
                            <select
                                id="transactionType"
                                name="transactionType"
                                className="form-select"
                                value={formData.transactionType}
                                onChange={handleChange}
                                required
                            >
                                <option value="INCOME">收入 (Income)</option>
                                <option value="EXPENSE">支出 (Expense)</option>
                                <option value="REFUND">退款 (Refund)</option>
                                <option value="INTERNAL_TRANSFER">內部轉帳 (Internal Transfer)</option>
                                <option value="CROSS_CONTRACT_TRANSFER">跨合約轉帳 (Cross-Contract Transfer)</option>
                            </select>
                        </div>

                        {needsRelatedContract && (
                            <div className="form-group">
                                <label className="form-label" htmlFor="relatedContractId">
                                    相關合約 *
                                </label>
                                <select
                                    id="relatedContractId"
                                    name="relatedContractId"
                                    className="form-select"
                                    value={formData.relatedContractId}
                                    onChange={handleChange}
                                    required={needsRelatedContract}
                                >
                                    <option value="">選擇相關合約</option>
                                    {contracts
                                        .filter(c => c.id !== formData.contractId)
                                        .map(contract => (
                                            <option key={contract.id} value={contract.id}>
                                                {contract.contractNumber} - {contract.name}
                                            </option>
                                        ))}
                                </select>
                                <div className="text-muted text-sm mt-xs">
                                    轉帳將從此合約扣除並增加到所選合約
                                </div>
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label" htmlFor="amount">
                                金額 *
                            </label>
                            <input
                                id="amount"
                                name="amount"
                                type="number"
                                className="form-input"
                                value={formData.amount}
                                onChange={handleChange}
                                placeholder="10000"
                                min="0"
                                step="0.01"
                                required
                            />
                            <div className="text-muted text-sm mt-xs">
                                {formData.transactionType === 'INCOME' && '輸入收入金額 (正數)'}
                                {formData.transactionType === 'EXPENSE' && '輸入支出金額 (正數)'}
                                {formData.transactionType === 'REFUND' && '輸入退款金額 (正數)'}
                                {formData.transactionType === 'INTERNAL_TRANSFER' && '輸入轉帳金額'}
                                {formData.transactionType === 'CROSS_CONTRACT_TRANSFER' && '輸入轉帳金額'}
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="category">
                                類別
                            </label>
                            <input
                                id="category"
                                name="category"
                                type="text"
                                className="form-input"
                                value={formData.category}
                                onChange={handleChange}
                                placeholder="例如：開發、行銷、伺服器費用"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="description">
                                描述 *
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                className="form-textarea"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="輸入交易詳情..."
                                rows={3}
                                required
                            />
                        </div>
                    </form>
                </div>

                <div className="modal-footer">
                    <button
                        type="button"
                        onClick={handleClose}
                        className="btn btn-secondary"
                    >
                        取消
                    </button>
                    <button
                        type="submit"
                        onClick={handleSubmit}
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? '儲存中...' : transactionId ? '更新交易' : '建立交易'}
                    </button>
                </div>
            </div>
        </div>
    );
};
