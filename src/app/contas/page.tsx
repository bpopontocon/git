"use client";

import Header from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ArrowLeft, FilePlus } from "lucide-react";

// Mock data - we will replace this with API data
const paidAccounts = [
  { id: "1", provider: "Empresa de Software LTDA", emissionDate: "2024-07-15", value: 1250.00, status: "pago" },
  { id: "2", provider: "Fornecedor de Equipamentos SA", emissionDate: "2024-07-12", value: 3800.50, status: "pago" },
  { id: "3", provider: "Consultoria e Serviços ME", emissionDate: "2024-07-10", value: 850.75, status: "pago" },
  { id: "4", provider: "Material de Escritório & Cia", emissionDate: "2024-07-08", value: 350.00, status: "pago" },
];

export default function ContasPage() {
  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  const formatDate = (dateString: string) => new Date(dateString + 'T00:00:00').toLocaleDateString('pt-BR');

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="flex items-center justify-between mb-8">
          <Link href="/" passHref>
            <Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" /> Voltar</Button>
          </Link>
          <div className="text-center">
            <h2 className="text-3xl font-bold font-headline">Contas Pagas - ERP</h2>
            <p className="text-md text-muted-foreground">Lista de contas pagas importadas do sistema.</p>
          </div>
          <div></div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Contas a Pagar</CardTitle>
            <CardDescription>Selecione uma conta para gerar a nota de empenho correspondente.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fornecedor</TableHead>
                  <TableHead>Data de Emissão</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-center">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paidAccounts.map((account) => (
                  <TableRow key={account.id}>
                    <TableCell className="font-medium">{account.provider}</TableCell>
                    <TableCell>{formatDate(account.emissionDate)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(account.value)}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={account.status === 'pago' ? 'secondary' : 'destructive'}>
                        {account.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                       <Link href={`/?provider=${encodeURIComponent(account.provider)}&value=${account.value}`} passHref>
                        <Button variant="ghost" size="icon" title="Gerar Empenho">
                          <FilePlus className="h-5 w-5" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
      <footer className="text-center p-4 mt-8 border-t border-border">
        <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Sindicato dos Produtores Rurais de Janaúba-MG. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
