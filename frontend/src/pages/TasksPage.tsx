import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface Task {
    id: string;
    taskType: string;
    title: string;
    description?: string;
    status: string;
    dueDate?: string;
    completedAt?: string;
    contract?: {
        id: string;
        contractNumber: string;
        name: string;
        clientName: string;
    };
    completedBy?: {
        fullName: string;
    };
}

export const TasksPage: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('PENDING');
    const { user } = useAuth();

    useEffect(() => {
        fetchTasks();
    }, [statusFilter]);

    const fetchTasks = async () => {
        try {
            const params = new URLSearchParams();
            if (statusFilter) params.append('status', statusFilter);

            const response = await api.get(`/tasks?${params.toString()}`);
            setTasks(response.data.tasks);
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCompleteTask = async (taskId: string) => {
        if (!confirm('Are you sure you want to complete this task? This may trigger settlement locking if it\'s a settlement audit task.')) {
            return;
        }

        try {
            await api.put(`/tasks/${taskId}/complete`);
            fetchTasks(); // Refresh the list
            alert('Task completed successfully!');
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to complete task');
        }
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'SETTLEMENT_AUDIT': return 'warning';
            case 'PERIODIC_SETTLEMENT': return 'primary';
            case 'CUSTOM': return 'default';
            default: return 'default';
        }
    };

    const getTypeLabel = (type: string) => {
        return type.replace(/_/g, ' ').toLowerCase()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    const isOverdue = (dueDate?: string) => {
        if (!dueDate) return false;
        return new Date(dueDate) < new Date();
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

    return (
        <Layout>
            <div className="flex justify-between items-center mb-xl">
                <h1>任務中心</h1>
                <div className="flex gap-md">
                    <span className="badge badge-warning" style={{ padding: 'var(--spacing-sm) var(--spacing-md)' }}>
                        {tasks.filter(t => t.status === 'PENDING').length} 待處理
                    </span>
                </div>
            </div>

            {/* Filters */}
            <div className="card mb-lg">
                <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">狀態</label>
                    <select
                        className="form-select"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="">所有狀態</option>
                        <option value="PENDING">待處理 (Pending)</option>
                        <option value="COMPLETED">已完成 (Completed)</option>
                        <option value="CANCELLED">已取消 (Cancelled)</option>
                    </select>
                </div>
            </div>

            {/* Tasks List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                {tasks.length === 0 ? (
                    <div className="card text-center p-xl">
                        <h3 className="text-muted">找不到任務</h3>
                        <p className="text-muted">
                            {statusFilter === 'PENDING'
                                ? '太棒了！您沒有待處理的任務。'
                                : '沒有符合篩選條件的任務。'}
                        </p>
                    </div>
                ) : (
                    tasks.map((task) => (
                        <div
                            key={task.id}
                            className="card"
                            style={{
                                borderLeft: task.status === 'PENDING'
                                    ? `4px solid ${isOverdue(task.dueDate) ? 'var(--color-danger)' : 'var(--color-warning)'}`
                                    : '4px solid var(--color-success)'
                            }}
                        >
                            <div className="flex justify-between items-start">
                                <div style={{ flex: 1 }}>
                                    <div className="flex items-center gap-md mb-sm">
                                        <h3 style={{ marginBottom: 0, fontSize: 'var(--text-lg)' }}>
                                            {task.title}
                                        </h3>
                                        <span className={`badge badge-${getTypeColor(task.taskType)}`}>
                                            {getTypeLabel(task.taskType)}
                                        </span>
                                        {task.status === 'PENDING' && isOverdue(task.dueDate) && (
                                            <span className="badge badge-danger">⚠️ 已逾期</span>
                                        )}
                                    </div>

                                    {task.description && (
                                        <p className="text-muted mb-md">{task.description}</p>
                                    )}

                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                        gap: 'var(--spacing-md)',
                                        marginTop: 'var(--spacing-md)'
                                    }}>
                                        {task.contract && (
                                            <div>
                                                <div className="text-muted text-xs mb-xs">合約</div>
                                                <div className="font-medium">{task.contract.contractNumber}</div>
                                                <div className="text-sm text-muted">{task.contract.name}</div>
                                            </div>
                                        )}

                                        <div>
                                            <div className="text-muted text-xs mb-xs">截止日期</div>
                                            <div className="font-medium" style={{
                                                color: isOverdue(task.dueDate) && task.status === 'PENDING'
                                                    ? 'var(--color-danger)'
                                                    : 'inherit'
                                            }}>
                                                {formatDate(task.dueDate)}
                                            </div>
                                        </div>

                                        {task.status === 'COMPLETED' && (
                                            <>
                                                <div>
                                                    <div className="text-muted text-xs mb-xs">完成日期</div>
                                                    <div className="font-medium">{formatDate(task.completedAt)}</div>
                                                </div>
                                                {task.completedBy && (
                                                    <div>
                                                        <div className="text-muted text-xs mb-xs">完成者</div>
                                                        <div className="font-medium">{task.completedBy.fullName}</div>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div style={{ marginLeft: 'var(--spacing-lg)' }}>
                                    {task.status === 'PENDING' ? (
                                        <button
                                            onClick={() => handleCompleteTask(task.id)}
                                            className="btn btn-success"
                                        >
                                            完成任務
                                        </button>
                                    ) : (
                                        <span className="badge badge-success" style={{
                                            padding: 'var(--spacing-sm) var(--spacing-md)',
                                            fontSize: 'var(--text-sm)'
                                        }}>
                                            ✓ {task.status}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {task.taskType === 'SETTLEMENT_AUDIT' && task.status === 'PENDING' && (
                                <div className="alert alert-warning mt-md" style={{ marginBottom: 0 }}>
                                    <strong>⚠️ 結算任務</strong><br />
                                    完成此任務將鎖定合約結算並凍結利潤/獎金指標。
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </Layout>
    );
};
