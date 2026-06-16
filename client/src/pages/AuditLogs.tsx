import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, LogIn, Edit, Trash2, CheckCircle2 } from "lucide-react";
import { useState } from "react";

export default function AuditLogs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("all");

  const auditLogs = [
    { id: 1, user: "João Silva", action: "CREATE_SHIPMENT", entity: "Remessa MAL260616ABC123", timestamp: "2026-06-16 17:30:45", status: "sucesso" },
    { id: 2, user: "Maria Santos", action: "UPDATE_STATUS", entity: "Remessa MAL260616XYZ789", timestamp: "2026-06-16 17:25:12", status: "sucesso" },
    { id: 3, user: "Pedro Oliveira", action: "LOGIN", entity: "Usuário", timestamp: "2026-06-16 17:20:00", status: "sucesso" },
    { id: 4, user: "Ana Costa", action: "DELETE_SHIPMENT", entity: "Remessa MAL260616DEF456", timestamp: "2026-06-16 17:15:30", status: "sucesso" },
    { id: 5, user: "João Silva", action: "CREATE_DELIVERY", entity: "Entrega MAL260616ABC123", timestamp: "2026-06-16 17:10:15", status: "sucesso" },
  ];

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch = searchTerm === "" ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entity.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAction = actionFilter === "all" || log.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  const actionIcons: Record<string, any> = {
    LOGIN: LogIn,
    CREATE_SHIPMENT: CheckCircle2,
    UPDATE_STATUS: Edit,
    DELETE_SHIPMENT: Trash2,
    CREATE_DELIVERY: CheckCircle2,
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Auditoria</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Histórico completo de operações do sistema</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Buscar por usuário ou entidade..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filtrar por ação" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as Ações</SelectItem>
                  <SelectItem value="LOGIN">Login</SelectItem>
                  <SelectItem value="CREATE_SHIPMENT">Criar Remessa</SelectItem>
                  <SelectItem value="UPDATE_STATUS">Atualizar Status</SelectItem>
                  <SelectItem value="DELETE_SHIPMENT">Deletar Remessa</SelectItem>
                  <SelectItem value="CREATE_DELIVERY">Criar Entrega</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Registros de Auditoria</CardTitle>
            <CardDescription>{filteredLogs.length} evento(s) encontrado(s)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuário</TableHead>
                    <TableHead>Ação</TableHead>
                    <TableHead>Entidade</TableHead>
                    <TableHead>Data/Hora</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs.map((log) => {
                    const Icon = actionIcons[log.action];
                    return (
                      <TableRow key={log.id}>
                        <TableCell className="font-semibold">{log.user}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {Icon && <Icon className="w-4 h-4 text-slate-500" />}
                            <span className="text-sm">{log.action.replace(/_/g, " ")}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{log.entity}</TableCell>
                        <TableCell className="text-sm text-slate-600 dark:text-slate-400">{log.timestamp}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-green-50 text-green-800">
                            Sucesso
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
