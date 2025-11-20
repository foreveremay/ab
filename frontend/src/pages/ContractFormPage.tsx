import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export const ContractFormPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isEditing = !!id;

    const [formData, setFormData] = useState({
        contractNumber: '',
        name: '',
        clientName: '',
        description: '',
        contractTotal: '',
        requiresPeriodicSettlement: false
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isEditing && id) {
            fetchContract();
        }
    }, [id]);

    const fetchContract = async () => {
        try {
            const response = await api.get(`/contracts/${id}`);
            const contract = response.data.contract;
            setFormData({
                contractNumber: contract.contractNumber,
                name: contract.name,
                clientName: contract.clientName,
                description: contract.description || '',
                contractTotal: contract.contractTotal.toString(),
                requiresPeriodicSettlement: contract.requiresPeriodicSettlement
            });
        } catch (err: any) {
            setError('Failed to load contract');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isEditing) {
                await api.put(`/contracts/${id}`, formData);
                alert('Contract updated successfully!');
            } else {
                const response = await api.post('/contracts', formData);
                alert('Contract created successfully!');
                navigate(`/contracts/${response.data.id}`);
                return;
            }
            navigate('/contracts');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to save contract');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
        }));
    };

    return (
        <Layout>
            <div className="flex justify-between items-center mb-xl">
                <h1>{isEditing ? '編輯合約' : '新增合約'}</h1>
                <button onClick={() => navigate('/contracts')} className="btn btn-secondary">
                    取消
                </button>
            </div>

            {error && (
                <div className="alert alert-danger mb-lg">
                    {error}
                </div>
            )}

            <div className="card">
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="contractNumber">
                            合約編號 *
                        </label>
                        <input
                            id="contractNumber"
                            name="contractNumber"
                            type="text"
                            className="form-input"
                            value={formData.contractNumber}
                            onChange={handleChange}
                            placeholder="C-2025-001"
                            required
                            disabled={isEditing}
                        />
                        {isEditing && (
                            <div className="text-muted text-sm mt-xs">
                                合約編號建立後無法更改
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="name">
                            合約名稱 *
                        </label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            className="form-input"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="網站開發專案"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="clientName">
                            客戶名稱 *
                        </label>
                        <input
                            id="clientName"
                            name="clientName"
                            type="text"
                            className="form-input"
                            value={formData.clientName}
                            onChange={handleChange}
                            placeholder="ABC 公司"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="contractTotal">
                            合約總額 *
                        </label>
                        <input
                            id="contractTotal"
                            name="contractTotal"
                            type="number"
                            className="form-input"
                            value={formData.contractTotal}
                            onChange={handleChange}
                            placeholder="100000"
                            min="0"
                            step="0.01"
                            required
                        />
                        <div className="text-muted text-sm mt-xs">
                            輸入合約總金額
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="description">
                            描述
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            className="form-textarea"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="使用 React 和 Node.js 進行全端網站應用程式開發..."
                            rows={4}
                        />
                    </div>

                    <div className="form-group">
                        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                name="requiresPeriodicSettlement"
                                checked={formData.requiresPeriodicSettlement}
                                onChange={handleChange}
                                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                            />
                            <span className="font-medium">需要定期結算</span>
                        </label>
                        <div className="text-muted text-sm mt-xs">
                            適用於需要每月結算的合約（例如：廣告、客戶服務）
                        </div>
                    </div>

                    <div className="flex gap-md justify-end mt-xl">
                        <button
                            type="button"
                            onClick={() => navigate('/contracts')}
                            className="btn btn-secondary"
                        >
                            取消
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? '儲存中...' : isEditing ? '更新合約' : '建立合約'}
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
};
