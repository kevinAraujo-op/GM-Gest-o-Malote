import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { trpc } from "@/lib/trpc";
import { Package, Truck, CheckCircle2, Clock, AlertCircle, TrendingUp } from "lucide-react";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function DashboardExecutive() {

  const shipmentsByStatus = [
    { name: "Criadas", value: 45 },
    { name: "Em Trânsito", value: 32 },
    { name: "Entregues", value: 128 },
    { name: "Atrasadas", value: 8 },
  ];

  const dailyMetrics = [
    { date: "Seg", criadas: 12, entregues: 15, atrasadas: 1 },
    { date: "Ter", criadas: 18, entregues: 22, atrasadas: 2 },
    { date: "Qua", criadas: 15, entregues: 18, atrasadas: 1 },
    { date: "Qui", criadas: 22, entregues: 20, atrasadas: 3 },
    { date: "Sex", criadas: 25, entregues: 28, atrasadas: 2 },
    { date: "Sab", criadas: 8, entregues: 12, atrasadas: 0 },
    { date: "Dom", criadas: 5, entregues: 8, atrasadas: 0 },
  ];

  const unitMetrics = [
    { name: "Matriz RJ", volume: 85, sla: 94 },
    { name: "Filial SP", volume: 62, sla: 88 },
    { name: "Filial BH", volume: 45, sla: 91 },
  ];

  const kpis = [
    {
      label: "Remessas Criadas",
      value: "213",
      change: "+12%",
      icon: Package,
      color: "bg-blue-100 text-blue-800",
    },
    {
      label: "Em Trânsito",
      value: "32",
      change: "-5%",
      icon: Truck,
      color: "bg-orange-100 text-orange-800",
    },
    {
      label: "Entregues",
      value: "128",
      change: "+8%",
      icon: CheckCircle2,
      color: "bg-green-100 text-green-800",
    },
    {
      label: "Taxa SLA",
      value: "91%",
      change: "+2%",
      icon: TrendingUp,
      color: "bg-purple-100 text-purple-800",
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard Executivo</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Indicadores operacionais e gerenciais</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Card key={kpi.label}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{kpi.label}</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{kpi.value}</p>
                      <p className="text-xs text-green-600 dark:text-green-400 mt-1">{kpi.change} vs semana anterior</p>
                    </div>
                    <div className={`p-2 rounded-lg ${kpi.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Distribuição por Status</CardTitle>
              <CardDescription>Remessas por status atual</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={shipmentsByStatus}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {shipmentsByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Métricas Diárias</CardTitle>
              <CardDescription>Últimos 7 dias</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyMetrics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="criadas" stroke="#3b82f6" name="Criadas" />
                  <Line type="monotone" dataKey="entregues" stroke="#10b981" name="Entregues" />
                  <Line type="monotone" dataKey="atrasadas" stroke="#ef4444" name="Atrasadas" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Performance por Unidade</CardTitle>
            <CardDescription>Volume de remessas e taxa de SLA</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={unitMetrics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="volume" fill="#3b82f6" name="Volume" />
                <Bar dataKey="sla" fill="#10b981" name="Taxa SLA (%)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Economia com Papel</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">R$ 2.850</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">Estimativa mensal</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Custo Médio/Operação</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-600">R$ 15,50</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">Redução de 22%</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Produtividade</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-purple-600">+35%</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">Vs período anterior</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
