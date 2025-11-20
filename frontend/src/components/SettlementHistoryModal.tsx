import React from 'react';

interface User {
    id: string;
    email: string;
    fullName: string;
}

export interface Settlement {
    id: string;
    settlementType: string;
    settledAt: string;
    settledBy?: User;
    unlockedAt?: string;
    unlockedBy?: User;
    unlockReason?: string;
    snapshotNetProfit: number;
    snapshotCompanyBonus: number;
    snapshotEmployeeBonus: number;
}

interface SettlementHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    settlements: Settlement[];
}

export const SettlementHistoryModal: React.FC<SettlementHistoryModalProps> = ({
    isOpen,
    onClose,
    settlements
}) => {
    if (!isOpen) return null;

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('zh-TW');
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('zh-TW', {
            style: 'currency',
            currency: 'TWD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '800px' }}>
                <div className="modal-header">
                    <h3>結算歷史記錄</h3>
                    <button onClick={onClose} className="close-btn">&times;</button>
                </div>

                <div className="modal-body">
                    {settlements.length === 0 ? (
                        <p className="text-center text-muted py-lg">尚無結算記錄</p>
                    ) : (
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>時間</th>
                                        <th>操作</th>
                                        <th>操作者</th>
                                        <th>快照數據 (淨利/公司/員工)</th>
                                        <th>備註</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {settlements.map((record) => (
                                        <React.Fragment key={record.id}>
                                            {/* Settlement Event */}
                                            <tr>
                                                <td>{formatDate(record.settledAt)}</td>
                                                <td><span className="badge badge-success">鎖定</span></td>
                                                <td>{record.settledBy?.fullName || record.settledBy?.email || 'Unknown'}</td>
                                                <td>
                                                    {formatCurrency(record.snapshotNetProfit)} /{' '}
                                                    {formatCurrency(record.snapshotCompanyBonus)} /{' '}
                                                    {formatCurrency(record.snapshotEmployeeBonus)}
                                                </td>
                                                <td>-</td>
                                            </tr>
                                            {/* Unlock Event (if exists) */}
                                            {record.unlockedAt && (
                                                <tr style={{ background: 'var(--color-bg-tertiary)' }}>
                                                    <td>{formatDate(record.unlockedAt)}</td>
                                                    <td><span className="badge badge-warning">解鎖</span></td>
                                                    <td>{record.unlockedBy?.fullName || record.unlockedBy?.email || 'Unknown'}</td>
                                                    <td className="text-muted">解除鎖定</td>
                                                    <td>{record.unlockReason}</td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    <button onClick={onClose} className="btn btn-secondary">
                        關閉
                    </button>
                </div>
            </div>
        </div>
    );
};
