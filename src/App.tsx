import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth-context';
import { Shell } from './components/layout/Shell';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ElectionManagement } from './pages/admin/ElectionManagement';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { VotingInterface } from './pages/student/VotingInterface';
import { Toaster } from './components/ui/sonner';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRole }: { children: React.ReactNode, allowedRole?: 'ADMIN' | 'STUDENT' }) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div className="h-screen w-full flex items-center justify-center text-slate-500 font-medium">Verifying Session...</div>;
  
  if (!user) return <Navigate to="/login" replace />;
  
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/student'} replace />;
  }
  
  return <>{children}</>;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRole="ADMIN">
          <Shell />
        </ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="elections" element={<ElectionManagement />} />
        <Route path="candidates" element={<ElectionManagement />} />
        <Route path="voters" element={<div className="p-8 text-center text-slate-400">Voter management module coming soon</div>} />
        <Route path="logs" element={<div className="p-8 text-center text-slate-400">Audit logs module coming soon</div>} />
      </Route>
      
      {/* Student Routes */}
      <Route path="/student" element={
        <ProtectedRoute allowedRole="STUDENT">
          <Shell />
        </ProtectedRoute>
      }>
        <Route index element={<StudentDashboard />} />
        <Route path="vote/:electionId" element={<VotingInterface />} />
        <Route path="history" element={<div className="p-8 text-center text-slate-400">Voting history module coming soon</div>} />
      </Route>
      
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-center" expand={true} richColors />
      </AuthProvider>
    </Router>
  );
}

export default App;