import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import api from "../api";
import type { Role } from "../types";

interface Props {
  children: React.ReactNode;
  requireRole?: Role;
}

export default function ProtectedRoute({ children, requireRole }: Props) {
  const token = localStorage.getItem("access_token");
  const [role, setRole] = useState<Role | null>(
    (localStorage.getItem("role") as Role | null) ?? null
  );
  const [loading, setLoading] = useState<boolean>(!!token && !role);
  const loc = useLocation();

  useEffect(() => {
    if (token && !role) {
      (async () => {
        try {
          const { data } = await api.get("/dashboard");
          const r = String(data.role).toLowerCase();
          localStorage.setItem("role", r);
          setRole(r as Role);
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [token, role]);

  // when comparing:
  if (requireRole && (role as string)?.toLowerCase() !== requireRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
