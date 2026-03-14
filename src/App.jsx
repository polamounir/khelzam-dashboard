import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Login from './pages/auth/Login';
import Dashboard from './pages/Dashboard';
import ExamList from './pages/exams/ExamList';
import ExamForm from './pages/exams/ExamForm';
import SubmissionList from './pages/results/SubmissionList';
import AdminManagement from './pages/admin/AdminManagement';
import SecurityLogs from './pages/admin/SecurityLogs';

const App = () => {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          
          <Route path="/exams">
            <Route index element={<ExamList />} />
            <Route path="new" element={<ExamForm />} />
            <Route path="edit/:id" element={<ExamForm />} />
          </Route>
          
          <Route path="/results">
            <Route index element={<SubmissionList />} />
            <Route path="exam/:examId" element={<SubmissionList />} />
          </Route>
          
          <Route element={<ProtectedRoute allowedRoles={['super']} />}>
            <Route path="/admin-management" element={<AdminManagement />} />
            <Route path="/security-logs" element={<SecurityLogs />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
};

export default App;
