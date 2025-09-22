"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getContasPagas } from '@/ai/flows/conta-azul-flow';
import type { ContaAPagar } from '@/ai/flows/conta-azul-flow';
import Header from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FilePlus, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function ContasPagasPage() {
  const [contas, setContas] = useState<ContaAPagar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchContas() {
      try {
        setLoading(true);
        setError(null);
        const result = await getContasPagas({
          data_vencimento_de: '2024-01-01',
          data_vencimento_ate: '2024-12-31',
          status: ['PAGO'],
        });
        
        if (result && result.itens) {
            setContas(result.itens);
        } else {
            // This might happen if the API call fails and we fall back to mock data
            // Or if the API returns a valid but empty response.
            setContas(result?.itens || []);
        }

      } catch (e: any) {
        console.error(e);
        setError('Falha ao carregar os dados. ' + (e.message || ''));
      } finally {
        setLoading(false);
      }
    }

    fetchContas();
  }, []);

  const formatCurrency = (value?: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

  const formatDate = (dateString?: string) =>
    dateString ? new Date(dateString).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'N/A';

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" => {
    switch (status) {
      case 'PAGO':
        return 'default';
      case 'ATRASADO':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle>Contas Pagas</CardTitle>
            <CardDescription>
              Lista de contas pagas importadas do seu ERP. Selecione uma conta para gerar a nota de empenho.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-4 text-lg">Buscando contas...</span>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-16 text-destructive">
                <AlertCircle className="h-8 w-8" />
                <span className="mt-4 text-lg text-center">{error}</span>
                 <p className="text-sm text-muted-foreground mt-2">Usando dados de exemplo como fallback.</p>
                 {/* Render table with mock data on error */}
                 <div className="w-full mt-4">
                    <AccountsTable contas={contas} formatCurrency={formatCurrency} formatDate={formatDate} getStatusVariant={getStatusVariant} />
                 </div>
              </div>
            ) : contas.length === 0 ? (
               <div className="text-center py-16">
                    <p className="text-muted-foreground">Nenhuma conta paga encontrada no período selecionado.</p>
                </div>
            ) : (
                <AccountsTable contas={contas} formatCurrency={formatCurrency} formatDate={formatDate} getStatusVariant={getStatusVariant} />
            )}
          </CardContent>
        </Card>
      </main>
      <footer className="text-center p-4 mt-8 border-t border-border">
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} Sindicato dos Produtores Rurais de Janaúba-MG. Todos os direitos reservados.
        </p>
      </footer>
    </div>
  );
}


function AccountsTable({ contas, formatCurrency, formatDate, getStatusVariant }: {
    contas: ContaAPagar[],
    formatCurrency: (value?: number) => string,
    formatDate: (dateString?: string) => string,
    getStatusVariant: (status: string) => "default" | "secondary" | "destructive"
}) {
    return (
        <TooltipProvider>
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fornecedor</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead className="text-center">Vencimento</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contas.map((conta) => (
                    <TableRow key={conta.id}>
                      <TableCell className="font-medium">{conta.fornecedor?.nome || 'N/A'}</TableCell>
                      <TableCell className="text-muted-foreground max-w-xs truncate">{conta.descricao}</TableCell>
                      <TableCell className="text-right">{formatCurrency(conta.pago)}</TableCell>
                      <TableCell className="text-center">{formatDate(conta.data_vencimento)}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={getStatusVariant(conta.status || '')}>
                          {conta.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link href={`/empenho?fornecedor=${encodeURIComponent(conta.fornecedor?.nome || '')}&valor=${conta.pago}&descricao=${encodeURIComponent(conta.descricao || '')}&cnpjCpf=${encodeURIComponent(conta.fornecedor?.documento || '')}`} passHref>
                                  <Button variant="ghost" size="icon">
                                    <FilePlus className="h-5 w-5" />
                                  </Button>
                                </Link>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Gerar Empenho</p>
                            </TooltipContent>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
        </TooltipProvider>
    );
}
