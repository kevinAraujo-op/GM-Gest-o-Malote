import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Users, Building2, Settings, AlertCircle } from "lucide-react";

export default function AdminDashboard() {
  const [, navigate] = useLocation();

  const adminMenus = [
    {
      icon: Users,
      label: "Gerenciar Usuários",
      description: "Criar, editar e remover usuários",
      path: "/admin/users",
      color: "bg-blue-100 text-blue-800",
    },
    {
      icon: Building2,
      label: "Gerenciar Unidades",
      description: "Cadastrar e configurar filiais",
      path: "/admin/units",
      color: "bg-green-100 text-green-800",
    },
    {
      icon: Settings,
      label: "Configurar SLA",
      description: "Definir regras de SLA por rota",
      path: "/admin/sla",
      color: "bg-purple-100 text-purple-800",
    },
    {
      icon: AlertCircle,
      label: "Auditoria",
      description: "Ver histórico de operações",
      path: "/admin/audit",
      color: "bg-orange-100 text-orange-800",
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Painel Administrativo</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Gerencie usuários, unidades e configurações do sistema</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {adminMenus.map((menu) => {
            const Icon = menu.icon;
            return (
              <Card key={menu.label} className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${menu.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 dark:text-white">{menu.label}</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{menu.description}</p>
                      <Button
                        onClick={() => navigate(menu.path)}
                        className="mt-4 bg-orange-500 hover:bg-orange-600"
                      >
                        Acessar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informações do Sistema</CardTitle>
            <CardDescription>Status geral do sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Usuários Ativos</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">24</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Unidades Cadastradas</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">3</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Remessas Processadas</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">1.245</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Uptime</p>
                <p className="text-2xl font-bold text-green-600 mt-1">99.9%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
