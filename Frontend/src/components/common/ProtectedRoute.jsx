import { Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../features/auth/AuthContext";

export function ProtectedRoute({ children }) {
  const { token, userData } = useContext(AuthContext);
  if (!token) return <Navigate to="/" />;
  if (userData?.role === "admin") return <Navigate to="/dashboardAdmin" />;
  if (!userData?.citizen) return <Navigate to="/completeProfile" />;
  return children;
}

export function PublicRoute({ children }) {
  const { token, userData } = useContext(AuthContext);
  if (!token) return children;
  if (userData?.role === "admin") return <Navigate to="/dashboardAdmin" />;
  return <Navigate to="/dashboard" />;
}

export function ProfileRoute({ children }) {
  const { token, userData } = useContext(AuthContext);
  if (!token) return <Navigate to="/" />;
  if (userData?.citizen) return <Navigate to="/dashboard" />;
  return children;
}

export function AdminRoute({ children }) {
  const { token, userData } = useContext(AuthContext);
  if (!token) return <Navigate to="/" />;
  if (userData?.role !== "admin") return <Navigate to="/dashboard" />;
  return children;
}

export function SharedRoute({ children }) {
  const { token } = useContext(AuthContext);
  if (!token) return <Navigate to="/" />;
  return children;
}