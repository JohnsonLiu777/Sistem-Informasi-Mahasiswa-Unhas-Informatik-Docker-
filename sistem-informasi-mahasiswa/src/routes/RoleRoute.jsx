import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * RoleRoute: Guard berbasis role.
 * Pakai: <RoleRoute allow={["super_admin"]}><Admin /></RoleRoute>
 */
export default function RoleRoute({ allow = [], children }) {
  const { role } = useAuth() || {};
  const location = useLocation();

  if (allow.includes(role)) return children;

  // Redirect bila tidak diizinkan (kembali ke dashboard)
  return <Navigate to="/" state={{ from: location }} replace />;
}
