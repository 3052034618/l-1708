import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from 'react';
import { useUserStore } from '@/store/userStore';
import MainLayout from "@/components/layout/MainLayout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import TaskList from "@/pages/Tasks/TaskList";
import NewTask from "@/pages/Tasks/NewTask";
import TaskDetail from "@/pages/Tasks/TaskDetail";
import Monitor from "@/pages/Monitor";
import SalinityMap from "@/pages/Visualization/SalinityMap";
import SedimentMap from "@/pages/Visualization/SedimentMap";
import Recommendation from "@/pages/Recommendation";
import Approval from "@/pages/Approval";
import Reports from "@/pages/Reports";
import SettingsPage from "@/pages/Settings";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isLoggedIn } = useUserStore();
  
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

function AuthRoute({ children }: { children: React.ReactNode }) {
  const { isLoggedIn } = useUserStore();
  
  if (isLoggedIn) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
}

export default function App() {
  const { isLoggedIn } = useUserStore();

  return (
    <Router>
      <Routes>
        <Route path="/login" element={
          <AuthRoute>
            <Login />
          </AuthRoute>
        } />
        
        <Route path="/" element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="tasks" element={<TaskList />} />
          <Route path="tasks/new" element={<NewTask />} />
          <Route path="tasks/:id" element={<TaskDetail />} />
          <Route path="monitor" element={<Monitor />} />
          <Route path="visualization" element={<Navigate to="/visualization/salinity" replace />} />
          <Route path="visualization/salinity" element={<SalinityMap />} />
          <Route path="visualization/sediment" element={<SedimentMap />} />
          <Route path="recommendation" element={<Recommendation />} />
          <Route path="approval" element={<Approval />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
