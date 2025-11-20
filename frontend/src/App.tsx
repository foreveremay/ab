import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ContractsPage } from './pages/ContractsPage';
import { ContractDetailPage } from './pages/ContractDetailPage';
import { ContractFormPage } from './pages/ContractFormPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { TasksPage } from './pages/TasksPage';
import { SettingsPage } from './pages/SettingsPage';
import './index.css';

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />

                    <Route path="/" element={
                        <ProtectedRoute>
                            <Navigate to="/dashboard" replace />
                        </ProtectedRoute>
                    } />

                    <Route path="/dashboard" element={
                        <ProtectedRoute>
                            <DashboardPage />
                        </ProtectedRoute>
                    } />

                    <Route path="/contracts" element={
                        <ProtectedRoute>
                            <ContractsPage />
                        </ProtectedRoute>
                    } />

                    <Route path="/contracts/new" element={
                        <ProtectedRoute>
                            <ContractFormPage />
                        </ProtectedRoute>
                    } />

                    <Route path="/contracts/:id/edit" element={
                        <ProtectedRoute>
                            <ContractFormPage />
                        </ProtectedRoute>
                    } />

                    <Route path="/contracts/:id" element={
                        <ProtectedRoute>
                            <ContractDetailPage />
                        </ProtectedRoute>
                    } />


                    <Route path="/transactions" element={
                        <ProtectedRoute>
                            <TransactionsPage />
                        </ProtectedRoute>
                    } />

                    <Route path="/tasks" element={
                        <ProtectedRoute>
                            <TasksPage />
                        </ProtectedRoute>
                    } />

                    <Route path="/settings" element={
                        <ProtectedRoute adminOnly>
                            <SettingsPage />
                        </ProtectedRoute>
                    } />

                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
