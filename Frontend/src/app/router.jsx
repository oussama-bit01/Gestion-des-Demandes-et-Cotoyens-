import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Dashboard from "../pages/dashboard/Dashboard";
import AdminDashboard from "../pages/admin/AdminDashboard";
import { AuthProvider } from "../features/auth/AuthContext";
import {
  ProtectedRoute,
  PublicRoute,
  ProfileRoute,
  AdminRoute,
  SharedRoute,
} from "../components/common/ProtectedRoute";
import CompleteProfile from "../pages/auth/CompleteProfile";
import RequestList from "../pages/requests/RequestsList";
import CreateRequest from "../pages/requests/CreateRequest";
import RequestDetails from "../pages/requests/RequestDetails";
import DashboardLayout from "../components/layout/DashboardLayout";
import ManageUsers from "../pages/admin/ManageUsers";
import ManageRequest from "../pages/admin/ManageRequests";
import { Route, Routes, BrowserRouter } from "react-router-dom";
import Settings from "../pages/settings/Settings";
import Reports from "../pages/admin/Reports";

export default function Router() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/"         element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

          {/* Complete profile */}
          <Route path="/completeProfile" element={<ProfileRoute><CompleteProfile /></ProfileRoute>} />

          {/* Citizen */}
          <Route path="/dashboard"         element={<ProtectedRoute><DashboardLayout><Dashboard /></DashboardLayout></ProtectedRoute>} />
          <Route path="/demandes"          element={<ProtectedRoute><DashboardLayout><RequestList /></DashboardLayout></ProtectedRoute>} />
          <Route path="/demandes/:id"      element={<ProtectedRoute><DashboardLayout><RequestDetails /></DashboardLayout></ProtectedRoute>} />
          <Route path="/createDemandes"    element={<ProtectedRoute><DashboardLayout><CreateRequest /></DashboardLayout></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/dashboardAdmin"  element={<AdminRoute><DashboardLayout><AdminDashboard /></DashboardLayout></AdminRoute>} />
          <Route path="/manageUser"      element={<AdminRoute><DashboardLayout><ManageUsers /></DashboardLayout></AdminRoute>} />
          <Route path="/manageRequests"  element={<AdminRoute><DashboardLayout><ManageRequest /></DashboardLayout></AdminRoute>} />
          <Route path="/reports"         element={<AdminRoute><DashboardLayout><Reports /></DashboardLayout></AdminRoute>} />

          {/* Shared — citizen + admin */}
          <Route path="/settings" element={<SharedRoute><DashboardLayout><Settings /></DashboardLayout></SharedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}