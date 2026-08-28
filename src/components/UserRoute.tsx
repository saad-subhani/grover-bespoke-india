import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getMyProfile } from "../services/api";

export default function UserRoute({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("user_token");
    if (!token) {
      navigate("/account/login", { state: { from: location.pathname }, replace: true });
      return;
    }
    // Validate token server-side before revealing protected content
    getMyProfile()
      .then(() => setChecked(true))
      .catch(() => {
        ["user_token", "user_name", "user_email"].forEach((k) => localStorage.removeItem(k));
        navigate("/account/login", { state: { from: location.pathname }, replace: true });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!checked) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm tracking-widest uppercase text-gray-400">Loading...</p>
      </div>
    );
  }

  return <>{children}</>;
}
