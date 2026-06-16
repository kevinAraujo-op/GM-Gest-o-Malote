import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Edit2, Trash2, MapPin } from "lucide-react";
import { useState } from "react";

export default function AdminUnits() {
  const [searchTerm, setSearchTerm] = useState("");

  const units = [
    { id: 1, name: "Matriz - Rio de Janeiro", city: "Rio de Janeiro", state: "RJ", active: true },
    { id: 2, name: "Filial - São Paulo", city: "São Paulo", state: "SP", active: true },
    { id: 3, name: "Filial - Belo Horizonte", city: "Belo Horizonte", state: "MG", active: true },
  ];

  const filteredUnits = units.filter((unit) =>
    searchTerm === "" ||
    unit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    unit.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Gerenciar Unidades</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Cadastrar e configurar filiais</p>
          </div>
          <Button className="bg-orange-500 hover:bg-orange-600 flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nova Unidade
          </Button>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Buscar por nome ou cidade..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Unidades</CardTitle>
            <CardDescription>{filteredUnits.length} unidade(s) encontrada(s)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Localização</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUnits.map((unit) => (
                    <TableRow key={unit.id}>
                      <TableCell className="font-semibold flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-orange-500" />
                        {unit.name}
                      </TableCell>
                      <TableCell>{unit.city}</TableCell>
                      <TableCell>{unit.state}</TableCell>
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
