import { useAuth } from "@/_core/hooks/useAuth";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { Spinner } from "@/components/ui/spinner";
import LoginPage from "./LoginPage";

export default function Home() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!loading && user) {
      // Redirect based on role
      if (user.role === "solicitante") {
        navigate("/shipments");
      } else if (user.role === "motorista") {
        navigate("/driver/dashboard");
      } else if (user.role === "admin") {
        navigate("/admin");
      } else if (user.role === "destinatario") {
        navigate("/shipments");
      }
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner />
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return null;
}
