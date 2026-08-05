import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { adminGetMe } from "../services/api";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<"loading" | "authenticated" | "unauthenticated">("loading");

  useEffect(() => {
    const token = localStorage.getItem("dashboard_token");
    if (!token) {
      setStatus("unauthenticated");
      return;
    }

    adminGetMe()
      .then(() => setStatus("authenticated"))
      .catch(() => {
        localStorage.removeItem("dashboard_token");
        setStatus("unauthenticated");
      });
  }, []);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f8f8]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-black" />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/dashboard/login" replace />;
  }

  return <>{children}</>;
}