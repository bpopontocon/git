"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getContasPagas, type ContaAPagar } from '@/ai/flows/conta-azul-flow';
import Header from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Download, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { generatePdf } from '@/lib/pdf-generator';
import type { FormData } from '@/lib/pdf-generator';

function getCookie(name: string): string | undefined {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift();
}

export default function ContasPagasPage() {
  const [contas, setContas] = useState<ContaAPagar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const accessToken = getCookie('conta_azul_access_token');
    setIsConnected(!!accessToken);
    
    async function fetchContas() {
      try {
        setLoading(true);
        setError(null);
        const result = await getContasPagas({
          data_vencimento_de: '2024-01-01',
          data_vencimento_ate: '2024-12-31',
        });
        
        if (result && result.itens) {
            setContas(result.itens);
        } else {
            setContas([]); 
            setError('Nenhuma conta encontrada ou formato de resposta inesperado.');
        }

      } catch (e: any) {
        console.error("Falha ao buscar contas:", e);
        setError(e.message || 'Falha ao conectar com a API. Exibindo dados de exemplo.');
        // In case of API failure, it automatically uses mock data from the flow
        const mockResult = await getContasPagas({ data_vencimento_de: '2024-01-01', data_vencimento_ate: '2024-12-31' });
        setContas(mockResult.itens);

      } finally {
        setLoading(false);
      }
    }

    fetchContas();
  }, []);

  const handleDownloadPdf = (conta: ContaAPagar) => {
    // Fill the form with data from the selected bill
    const formData: FormData = {
      ano: new Date(conta.data_vencimento || new Date()).getFullYear(),
      dataCompetencia: conta.data_vencimento || new Date().toISOString().split('T')[0],
      categoria: "Aquis. de Material/Serviço",
      centroDeCusto: "Centro de Custo Principal",
      descricao: conta.descricao || "Descrição não informada",
      fornecedor: conta.fornecedor?.nome || "Fornecedor não informado",
      cnpjCpf: conta.fornecedor?.documento || "Documento não informado",
      valor: conta.pago || 0,
      desconto: 0,
      dotacaoOrcamentaria: "01.02.03-4567-89",
      saldoAnteriorDotacao: 10000,
      valorEmpenhadoDotacao: conta.pago || 0,
      saldoAtualDotacao: 10000 - (conta.pago || 0),
      valorLiquidadoPagamento: conta.pago || 0,
      descontoPagamento: 0,
      valorLiquidoPagamento: conta.pago || 0,
    };

    generatePdf(formData, 'template_unico');
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Painel de Contas Pagas</CardTitle>
              <CardDescription>
                Selecione uma conta para baixar a nota de empenho em PDF.
              </CardDescription>
            </div>
             {!isConnected && (
              <Button asChild>
                <Link href="/api/conta-azul/auth">Conectar com Conta Azul</Link>
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-4 text-lg">Buscando contas...</span>
              </div>
            ) : error && contas.length > 0 ? (
               <div className="w-full">
                  <div className="flex flex-col items-center justify-center py-4 text-destructive">
                    <AlertCircle className="h-8 w-8" />
                    <span className="mt-4 text-lg text-center">{error}</span>
                  </div>
                  <AccountsTable contas={contas} onDownloadPdf={handleDownloadPdf} />
               </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-16 text-destructive">
                <AlertCircle className="h-8 w-8" />
                <span className="mt-4 text-lg text-center">{error}</span>
                 {!isConnected && (
                    <Button asChild className="mt-4">
                        <Link href="/api/conta-azul/auth">Conectar com Conta Azul</Link>
                    </Button>
                )}
              </div>
            ) : contas.length === 0 ? (
               <div className="text-center py-16">
                    <p className="text-muted-foreground">Nenhuma conta paga encontrada no período selecionado.</p>
                </div>
            ) : (
                <AccountsTable contas={contas} onDownloadPdf={handleDownloadPdf} />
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

const formatCurrency = (value?: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

const formatDate = (dateString?: string) =>
  dateString ? new Date(dateString).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'N/A';

const getStatusVariant = (status?: string): "default" | "secondary" | "destructive" => {
  switch (status) {
    case 'PAGO':
      return 'default';
    case 'ATRASADO':
      return 'destructive';
    default:
      return 'secondary';
  }
};

function AccountsTable({ contas, onDownloadPdf }: {
    contas: ContaAPagar[],
    onDownloadPdf: (conta: ContaAPagar) => void;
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
                        <Badge variant={getStatusVariant(conta.status)}>
                          {conta.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Tooltip>
                            <TooltipTrigger asChild>
                               <Button variant="ghost" size="icon" onClick={() => onDownloadPdf(conta)}>
                                  <Download className="h-5 w-5" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Baixar Empenho em PDF</p>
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