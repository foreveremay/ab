import React, { useState, useEffect } from 'react';
import api from '../services/api';

interface BonusRule {
    id?: string;
    ruleName: string;
    description?: string;
    profitThresholdMin?: number;
    profitThresholdMax?: number;
    standardRatio: number;
    isActive: boolean;
}

interface BonusRuleFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    initialData?: BonusRule;
}

export const BonusRuleFormModal: React.FC<BonusRuleFormModalProps> = ({
    isOpen,
    onClose,
    onSuccess,
    initialData
}) => {
    const [formData, setFormData] = useState<BonusRule>({
        ruleName: '',
        description: '',
        profitThresholdMin: 0,
        profitThresholdMax: undefined,
        standardRatio: 0.3, // Default 30%
        isActive: true
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData({
                ruleName: '',
                description: '',
                profitThresholdMin: 0,
                profitThresholdMax: undefined,
                standardRatio: 0.3,
                isActive: true
            });
        }
        setError('');
    }, [initialData, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            if (initialData?.id) {
                await api.put(`/bonus-rules/${initialData.id}`, formData);
            } else {
                await api.post('/bonus-rules', formData);
            }
            onSuccess();
            onClose();
        } catch (err: any) {
            console.error('Failed to save bonus rule:', err);
            setError(err.response?.data?.message || '儲存失敗，請稍後再試');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h3>{initialData ? '編輯獎金規則' : '新增獎金規則'}</h3>
                    <button onClick={onClose} className="close-btn">&times;</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>規則名稱 *</label>
                        <input
                            type="text"
                            value={formData.ruleName}
                            onChange={(e) => setFormData({ ...formData, ruleName: e.target.value })}
                            required
                            className="form-control"
                            placeholder="例如：標準分配規則"
                        />
                    </div>

                    <div className="form-group">
                        <label>描述</label>
                        <textarea
                            value={formData.description || ''}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="form-control"
                            rows={3}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-md">
                        <div className="form-group">
                            <label>最低利潤門檻 ($)</label>
                            <input
                                type="number"
                                value={formData.profitThresholdMin || ''}
                                onChange={(e) => setFormData({ ...formData, profitThresholdMin: Number(e.target.value) })}
                                className="form-control"
                                min="0"
                            />
                        </div>
                        <div className="form-group">
                            <label>最高利潤門檻 ($) (選填)</label>
                            <input
                                type="number"
                                value={formData.profitThresholdMax || ''}
                                onChange={(e) => setFormData({ ...formData, profitThresholdMax: e.target.value ? Number(e.target.value) : undefined })}
                                className="form-control"
                                min="0"
                                placeholder="無上限"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>員工分配比例 (0-1) *</label>
                        <input
                            type="number"
                            value={formData.standardRatio}
                            onChange={(e) => setFormData({ ...formData, standardRatio: Number(e.target.value) })}
                            required
                            className="form-control"
                            step="0.01"
                            min="0"
                            max="1"
                        />
                        <small className="text-muted">
                            例如：0.3 表示 30% 分配給員工，70% 分配給公司
                        </small>
                    </div>

                    <div className="form-group">
                        <label className="flex items-center gap-sm">
                            <input
                                type="checkbox"
                                checked={formData.isActive}
                                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                            />
                            啟用此規則
                        </label>
                    </div>

                    {error && <div className="alert alert-danger mb-md">{error}</div>}

                    <div className="modal-footer">
                        <button type="button" onClick={onClose} className="btn btn-secondary">
                            取消
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? '儲存中...' : '儲存'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
