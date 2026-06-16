import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { Search, Plus, Edit2, Trash2 } from "lucide-react";
import { useState } from "react";

export default function AdminUsers() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

  const users = [
    { id: 1, name: "João Silva", email: "joao@company.com", role: "solicitante", unit: "Matriz RJ", status: "ativo" },
    { id: 2, name: "Maria Santos", email: "maria@company.com", role: "motorista", unit: "Matriz RJ", status: "ativo" },
    { id: 3, name: "Pedro Oliveira", email: "pedro@company.com", role: "admin", unit: "Matriz RJ", status: "ativo" },
    { id: 4, name: "Ana Costa", email: "ana@company.com", role: "destinatario", unit: "Filial SP", status: "ativo" },
  ];

  const filteredUsers = users.filter((user) =>
    searchTerm === "" ||
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const roleColors: Record<string, string> = {
    solicitante: "bg-blue-100 text-blue-800",
    motorista: "bg-orange-100 text-orange-800",
    destinatario: "bg-green-100 text-green-800",
    admin: "bg-purple-100 text-purple-800",
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Gerenciar Usuários</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Criar, editar e remover usuários do sistema</p>
          </div>
          <Button className="bg-orange-500 hover:bg-orange-600 flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Novo Usuário
          </Button>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Buscar por nome ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Usuários</CardTitle>
            <CardDescription>{filteredUsers.length} usuário(s) encontrado(s)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Perfil</TableHead>
                    <TableHead>Unidade</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-semibold">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge className={roleColors[user.role] || "bg-gray-100 text-gray-800"}>
                          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>{user.unit}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-green-50 text-green-800">
                          Ativo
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
