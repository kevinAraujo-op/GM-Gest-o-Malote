import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "./_core/hooks/useAuth";
import { Spinner } from "./components/ui/spinner";
import Home from "./pages/Home";
import LoginPage from "./pages/LoginPage";
import DashboardLayout from "./components/DashboardLayout";
import ShipmentCreate from "./pages/ShipmentCreate";
import ShipmentList from "./pages/ShipmentList";
import ShipmentDetail from "./pages/ShipmentDetail";
import DriverDashboard from "./pages/DriverDashboard";
import DeliveryConfirm from "./pages/DeliveryConfirm";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminUnits from "./pages/AdminUnits";
import AdminSLA from "./pages/AdminSLA";
import DashboardExecutive from "./pages/DashboardExecutive";
import AuditLogs from "./pages/AuditLogs";

function ProtectedRoute({ component: Component, requiredRoles }: any) {
  const { user, loading } = useAuth();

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

  if (requiredRoles && !requiredRoles.includes(user.role)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Acesso Negado</h1>
          <p className="text-muted-foreground">Você não tem permissão para acessar esta página.</p>
        </div>
      </div>
    );
  }

  return <Component />;
}

function Router() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner />
      </div>
    );
  }

  if (!user) {
    return (
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login" component={LoginPage} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  // Role-based routing
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Home} />

      {/* Solicitante routes */}
      {user.role === "solicitante" && (
        <>
          <Route path="/shipments/create" component={ShipmentCreate} />
          <Route path="/shipments" component={ShipmentList} />
          <Route path="/shipments/:id" component={ShipmentDetail} />
        </>
      )}

      {/* Motorista routes */}
      {user.role === "motorista" && (
        <>
          <Route path="/driver/dashboard" component={DriverDashboard} />
          <Route path="/driver/delivery/:id" component={DeliveryConfirm} />
        </>
      )}

      {/* Admin routes */}
      {user.role === "admin" && (
        <>
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin/users" component={AdminUsers} />
          <Route path="/admin/units" component={AdminUnits} />
          <Route path="/admin/sla" component={AdminSLA} />
          <Route path="/admin/dashboard" component={DashboardExecutive} />
          <Route path="/admin/audit" component={AuditLogs} />
          <Route path="/shipments" component={ShipmentList} />
          <Route path="/shipments/:id" component={ShipmentDetail} />
        </>
      )}

      {/* Destinatário routes */}
      {user.role === "destinatario" && (
        <>
          <Route path="/shipments" component={ShipmentList} />
          <Route path="/shipments/:id" component={ShipmentDetail} />
        </>
      )}

      {/* Fallback */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
