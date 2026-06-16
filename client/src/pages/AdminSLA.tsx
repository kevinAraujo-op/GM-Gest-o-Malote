import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Edit2, Trash2, Clock } from "lucide-react";
import { useState } from "react";

export default function AdminSLA() {
  const [searchTerm, setSearchTerm] = useState("");

  const slaRules = [
    { id: 1, origin: "Matriz RJ", destination: "Filial SP", priority: "normal", hours: 48, active: true },
    { id: 2, origin: "Matriz RJ", destination: "Filial SP", priority: "urgente", hours: 24, active: true },
    { id: 3, origin: "Matriz RJ", destination: "Filial SP", priority: "critica", hours: 12, active: true },
    { id: 4, origin: "Matriz RJ", destination: "Filial BH", priority: "normal", hours: 36, active: true },
  ];

  const filteredRules = slaRules.filter((rule) =>
    searchTerm === "" ||
    rule.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rule.destination.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const priorityColors: Record<string, string> = {
    normal: "bg-blue-100 text-blue-800",
    urgente: "bg-orange-100 text-orange-800",
    critica: "bg-red-100 text-red-800",
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Configurar SLA</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Definir regras de SLA por rota e prioridade</p>
          </div>
          <Button className="bg-orange-500 hover:bg-orange-600 flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nova Regra
          </Button>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Buscar por origem ou destino..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Regras de SLA</CardTitle>
            <CardDescription>{filteredRules.length} regra(s) encontrada(s)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Origem</TableHead>
                    <TableHead>Destino</TableHead>
                    <TableHead>Prioridade</TableHead>
                    <TableHead className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      SLA (horas)
                    </TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRules.map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell className="font-semibold">{rule.origin}</TableCell>
                      <TableCell>{rule.destination}</TableCell>
                      <TableCell>
                        <Badge className={priorityColors[rule.priority] || "bg-gray-100 text-gray-800"}>
                          {rule.priority.charAt(0).toUpperCase() + rule.priority.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono font-semibold">{rule.hours}h</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-green-50 text-green-800">
                          Ativa
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
