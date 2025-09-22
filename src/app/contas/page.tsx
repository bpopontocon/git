"use client";

import Header from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ArrowLeft, FilePlus, Loader2 } from "lucide-react";
import type { ContaAPagar } from "@/ai/flows/conta-azul-flow";
import { getPaidBills } from "@/ai/flows/conta-azul-flow";
import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


export default function ContasPage() {
  const [accounts, setAccounts] = useState<ContaAPagar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAccounts() {
      try {
        setLoading(true);
        const paidAccounts = await getPaidBills();
        setAccounts(paidAccounts);
      } catch (e: any) {
        setError("Não foi possível carregar as contas pagas. Verifique a conexão com a API.");
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchAccounts();
  }, []);


  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  const formatDate = (dateString: string) => new Date(dateString + 'T00:00:00').toLocaleDateString('pt-BR');

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center p-8">
          <Loader2 className="mr-2 h-8 w-8 animate-spin" />
          <span className="text-lg">Carregando contas...</span>
        </div>
      )
    }

    if (error) {
      return (
          <Alert variant="destructive" className="m-4">
              <AlertTitle>Erro</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
          </Alert>
      )
    }
    
    if (accounts.length === 0) {
      return (
          <div className="text-center p-8">
              <p>Nenhuma conta paga encontrada no período.</p>
          </div>
      )
    }
    
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Fornecedor</TableHead>
            <TableHead>Data de Vencimento</TableHead>
            <TableHead className="text-right">Valor</TableHead>
            <TableHead className="text-center">Status</TableHead>
            <TableHead className="text-center">Ação</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {accounts.map((account) => (
            <TableRow key={account.id}>
              <TableCell className="font-medium">{account.fornecedor?.nome}</TableCell>
              <TableCell>{formatDate(account.data_vencimento)}</TableCell>
              <TableCell className="text-right">{formatCurrency(account.total)}</TableCell>
              <TableCell className="text-center">
                <Badge variant={account.status === 'RECEBIDO' ? 'secondary' : 'destructive'}>
                  Pago
                </Badge>
              </TableCell>
              <TableCell className="text-center">
                 <Link href={`/?fornecedor=${encodeURIComponent(account.fornecedor?.nome || '')}&cnpjCpf=${''}&valor=${account.total}&descricao=${encodeURIComponent(account.descricao)}`} passHref>
                  <Button variant="ghost" size="icon" title="Gerar Empenho">
                    <FilePlus className="h-5 w-5" />
                  </Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )
  }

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
            {renderContent()}
          </CardContent>
        </Card>
      </main>
      <footer className="text-center p-4 mt-8 border-t border-border">
        <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Sindicato dos Produtores Rurais de Janaúba-MG. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
