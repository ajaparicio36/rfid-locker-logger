/**
 * Main App Component with Routing
 */

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { AdminSetupPage } from "@/pages/AdminSetupPage";
import { StudentRegistrationPage } from "@/pages/StudentRegistrationPage";
import { DepositFlowPage } from "@/pages/DepositFlowPage";
import { AdminDashboardPage } from "@/pages/AdminDashboardPage";
import { LockerListPage } from "@/pages/LockerListPage";
import { StudentListPage } from "@/pages/StudentListPage";
import { authApi } from "@/services/api";
import { Spinner } from "@/components/ui/spinner";

function App() {
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(true);
  const [hasAdmin, setHasAdmin] = useState(false);

  useEffect(() => {
    // Check if admin exists on app load
    const checkAdmin = async () => {
      try {
        const response = await authApi.checkAdminExists();
        setHasAdmin(response.data ?? false);
        console.log("Admin exists:", response.data);
      } catch (error) {
        console.error("Failed to check admin existence:", error);
        setHasAdmin(false);
      } finally {
        setIsCheckingAdmin(false);
      }
    };

    checkAdmin();
  }, []);

  if (isCheckingAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Setup Route - Only accessible when no admin exists */}
        {!hasAdmin && (
          <Route
            path="/setup"
            element={
              <AdminSetupPage onSetupComplete={() => setHasAdmin(true)} />
            }
          />
        )}

        {/* Redirect to setup if no admin exists */}
        {!hasAdmin && (
          <Route path="*" element={<Navigate to="/setup" replace />} />
        )}

        {/* Public Routes - Only accessible when admin exists */}
        {hasAdmin && (
          <>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<StudentRegistrationPage />} />
            <Route path="/deposit" element={<DepositFlowPage />} />

            {/* Protected Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/lockers"
              element={
                <ProtectedRoute>
                  <LockerListPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/students"
              element={
                <ProtectedRoute>
                  <StudentListPage />
                </ProtectedRoute>
              }
            />

            {/* Redirect unknown routes to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
