import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Package, MapPin, User, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { useLocation } from "wouter";

export default function ShipmentDetail() {
  const [, navigate] = useLocation();

  const shipment = {
    id: "MAL260616ABC123",
    status: "em_transito",
    priority: "urgente",
    requester: "João Silva",
    recipient: "Maria Santos",
    origin: "Matriz - Rio de Janeiro",
    destination: "Filial - São Paulo",
    description: "Documentos e relatórios financeiros",
    quantity: 3,
    weight: 2.5,
    createdAt: "2026-06-16 10:30:00",
    slaHours: 24,
    slaStatus: "no_prazo",
  };

  const timeline = [
    { status: "Criada", time: "10:30", date: "16/06", completed: true },
    { status: "Coleta Programada", time: "11:00", date: "16/06", completed: true },
    { status: "Coletada", time: "14:15", date: "16/06", completed: true },
    { status: "Em Trânsito", time: "15:45", date: "16/06", completed: true },
    { status: "Entrega Prevista", time: "09:00", date: "17/06", completed: false },
  ];

  const statusColors: Record<string, string> = {
    criada: "bg-blue-100 text-blue-800",
    em_transito: "bg-orange-100 text-orange-800",
    entregue: "bg-green-100 text-green-800",
    atrasada: "bg-red-100 text-red-800",
    urgente: "bg-red-100 text-red-800",
    normal: "bg-blue-100 text-blue-800",
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Remessa {shipment.id}</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Criada em {shipment.createdAt}</p>
          </div>
          <div className="flex gap-2">
            <Badge className={statusColors[shipment.status] || "bg-gray-100 text-gray-800"}>
              {shipment.status.replace(/_/g, " ").toUpperCase()}
            </Badge>
            <Badge className={statusColors[shipment.priority] || "bg-gray-100 text-gray-800"}>
              {shipment.priority.toUpperCase()}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="w-5 h-5" />
                Solicitante
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-semibold text-slate-900 dark:text-white">{shipment.requester}</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">De: {shipment.origin}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="w-5 h-5" />
                Destinatário
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-semibold text-slate-900 dark:text-white">{shipment.recipient}</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Para: {shipment.destination}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Package className="w-5 h-5" />
              Detalhes da Remessa
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Descrição</p>
                <p className="font-semibold text-slate-900 dark:text-white mt-1">{shipment.description}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Quantidade</p>
                <p className="font-semibold text-slate-900 dark:text-white mt-1">{shipment.quantity} volumes</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Peso</p>
                <p className="font-semibold text-slate-900 dark:text-white mt-1">{shipment.weight} kg</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">SLA</p>
                <p className="font-semibold text-slate-900 dark:text-white mt-1">{shipment.slaHours}h</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Histórico de Rastreamento
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {timeline.map((event, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      event.completed ? "bg-green-100 text-green-800" : "bg-slate-200 text-slate-600"
                    }`}>
                      {event.completed ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                    </div>
                    {index < timeline.length - 1 && <div className="w-0.5 h-12 bg-slate-300 my-1" />}
                  </div>
                  <div className="flex-1 pt-1">
                    <p className="font-semibold text-slate-900 dark:text-white">{event.status}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{event.time} - {event.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate("/shipments")}>Voltar</Button>
          <Button className="bg-orange-500 hover:bg-orange-600">Editar Remessa</Button>
        </div>
      </div>
    </div>
  );
}
