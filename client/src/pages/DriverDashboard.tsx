import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Truck, Package, CheckCircle2, AlertCircle } from "lucide-react";

export default function DriverDashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const pickupsQuery = trpc.pickups.listByDriver.useQuery();
  const deliveriesQuery = trpc.deliveries.listByDriver.useQuery();

  const pendingPickups = (pickupsQuery.data || []).filter((p: any) => !p.completedAt);
  const pendingDeliveries = (deliveriesQuery.data || []).filter((d: any) => !d.completedAt);

  const stats = [
    {
      label: "Coletas Pendentes",
      value: pendingPickups.length,
      icon: Package,
      color: "bg-blue-100 text-blue-800",
    },
    {
      label: "Entregas Pendentes",
      value: pendingDeliveries.length,
      icon: Truck,
      color: "bg-orange-100 text-orange-800",
    },
    {
      label: "Coletas Realizadas",
      value: (pickupsQuery.data || []).filter((p: any) => p.completedAt).length,
      icon: CheckCircle2,
      color: "bg-green-100 text-green-800",
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Painel do Motorista</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Acompanhe suas coletas e entregas</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{stat.label}</p>
                      <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">{stat.value}</p>
                    </div>
                    <div className={`p-3 rounded-lg ${stat.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Pending Pickups */}
        <Card>
          <CardHeader>
            <CardTitle>Coletas Pendentes</CardTitle>
            <CardDescription>{pendingPickups.length} coleta(s) aguardando</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingPickups.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-2" />
                <p className="text-slate-600 dark:text-slate-400">Todas as coletas foram realizadas!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Número</TableHead>
                      <TableHead>Destinatário</TableHead>
                      <TableHead>Origem</TableHead>
                      <TableHead>Destino</TableHead>
                      <TableHead>Prioridade</TableHead>
                      <TableHead>Ação</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingPickups.map((pickup: any) => (
                      <TableRow key={pickup.id}>
                        <TableCell className="font-mono font-semibold">{pickup.shipmentNumber}</TableCell>
                        <TableCell>{pickup.recipientName}</TableCell>
                        <TableCell className="text-sm">{pickup.originUnitId}</TableCell>
                        <TableCell className="text-sm">{pickup.destinationUnitId}</TableCell>
                        <TableCell>
                          <Badge variant={pickup.priority === "critica" ? "destructive" : "secondary"}>
                            {pickup.priority.charAt(0).toUpperCase() + pickup.priority.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => navigate(`/driver/pickup/${pickup.shipmentId}`)}
                            className="bg-blue-500 hover:bg-blue-600"
                          >
                            Confirmar Coleta
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Deliveries */}
        <Card>
          <CardHeader>
            <CardTitle>Entregas Pendentes</CardTitle>
            <CardDescription>{pendingDeliveries.length} entrega(s) aguardando</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingDeliveries.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-2" />
                <p className="text-slate-600 dark:text-slate-400">Todas as entregas foram realizadas!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Número</TableHead>
                      <TableHead>Destinatário</TableHead>
                      <TableHead>Origem</TableHead>
                      <TableHead>Destino</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Ação</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingDeliveries.map((delivery: any) => (
                      <TableRow key={delivery.id}>
                        <TableCell className="font-mono font-semibold">{delivery.shipmentNumber}</TableCell>
                        <TableCell>{delivery.recipientName}</TableCell>
                        <TableCell className="text-sm">{delivery.originUnitId}</TableCell>
                        <TableCell className="text-sm">{delivery.destinationUnitId}</TableCell>
                        <TableCell>
                          <Badge variant="outline">Em Trânsito</Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => navigate(`/driver/delivery/${delivery.shipmentId}`)}
                            className="bg-green-500 hover:bg-green-600"
                          >
                            Confirmar Entrega
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
