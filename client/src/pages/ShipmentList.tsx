import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useState } from "react";
import { Search, Plus, Eye } from "lucide-react";

const statusColors: Record<string, string> = {
  solicitacao_criada: "bg-blue-100 text-blue-800",
  aguardando_coleta: "bg-yellow-100 text-yellow-800",
  coleta_programada: "bg-purple-100 text-purple-800",
  coletado: "bg-indigo-100 text-indigo-800",
  em_transito: "bg-cyan-100 text-cyan-800",
  em_armazenamento: "bg-orange-100 text-orange-800",
  em_rota_entrega: "bg-lime-100 text-lime-800",
  entregue: "bg-green-100 text-green-800",
  atrasado: "bg-red-100 text-red-800",
  devolvido: "bg-gray-100 text-gray-800",
  cancelado: "bg-slate-100 text-slate-800",
  extraviado: "bg-red-200 text-red-900",
  ocorrencia_registrada: "bg-amber-100 text-amber-800",
};

const statusLabels: Record<string, string> = {
  solicitacao_criada: "Solicitação Criada",
  aguardando_coleta: "Aguardando Coleta",
  coleta_programada: "Coleta Programada",
  coletado: "Coletado",
  em_transito: "Em Trânsito",
  em_armazenamento: "Em Armazenamento",
  em_rota_entrega: "Em Rota para Entrega",
  entregue: "Entregue",
  atrasado: "Atrasado",
  devolvido: "Devolvido",
  cancelado: "Cancelado",
  extraviado: "Extraviado",
  ocorrencia_registrada: "Ocorrência Registrada",
};

export default function ShipmentList() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const shipmentsQuery = trpc.shipments.list.useQuery();
  const shipments = shipmentsQuery.data || [];

  const filteredShipments = shipments.filter((shipment) => {
    const matchesSearch = searchTerm === "" || 
      shipment.shipmentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.recipientName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || shipment.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Remessas</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Gerencie todas as suas remessas e acompanhe o status</p>
          </div>
          {user?.role === "solicitante" && (
            <Button onClick={() => navigate("/shipments/create")} className="bg-orange-500 hover:bg-orange-600 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Nova Remessa
            </Button>
          )}
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Buscar por número ou destinatário..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filtrar por status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Status</SelectItem>
                  <SelectItem value="solicitacao_criada">Solicitação Criada</SelectItem>
                  <SelectItem value="aguardando_coleta">Aguardando Coleta</SelectItem>
                  <SelectItem value="coletado">Coletado</SelectItem>
                  <SelectItem value="em_transito">Em Trânsito</SelectItem>
                  <SelectItem value="entregue">Entregue</SelectItem>
                  <SelectItem value="atrasado">Atrasado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Remessas</CardTitle>
            <CardDescription>{filteredShipments.length} remessa(s) encontrada(s)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número</TableHead>
                    <TableHead>Destinatário</TableHead>
                    <TableHead>Origem</TableHead>
                    <TableHead>Destino</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Prioridade</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Ação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredShipments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                        Nenhuma remessa encontrada
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredShipments.map((shipment) => (
                      <TableRow key={shipment.id} className="hover:bg-slate-50 dark:hover:bg-slate-800">
                        <TableCell className="font-mono font-semibold">{shipment.shipmentNumber}</TableCell>
                        <TableCell>{shipment.recipientName}</TableCell>
                        <TableCell className="text-sm">{shipment.originUnitId}</TableCell>
                        <TableCell className="text-sm">{shipment.destinationUnitId}</TableCell>
                        <TableCell>
                          <Badge className={statusColors[shipment.status] || "bg-gray-100 text-gray-800"}>
                            {statusLabels[shipment.status] || shipment.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={shipment.priority === "critica" ? "destructive" : shipment.priority === "urgente" ? "secondary" : "outline"}>
                            {shipment.priority.charAt(0).toUpperCase() + shipment.priority.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{new Date(shipment.createdAt).toLocaleDateString("pt-BR")}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/shipments/${shipment.id}`)}
                            className="flex items-center gap-2"
                          >
                            <Eye className="w-4 h-4" />
                            Ver
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
