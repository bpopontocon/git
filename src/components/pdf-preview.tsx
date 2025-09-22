"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { FormData } from "./customization-form";

type PdfPreviewProps = {
  formData: Partial<FormData>;
  templateId: string;
};

export function PdfPreview({ formData }: PdfPreviewProps) {
  const formatCurrency = (value?: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
  const formatDate = (dateString?: string) => dateString ? new Date(dateString + 'T00:00:00').toLocaleDateString('pt-BR') : '...';

  const valor = formData.valor || 0;
  const desconto = formData.desconto || 0;

  const valorLiquidado = formData.valorLiquidadoPagamento || 0;
  const descontoPagamento = formData.descontoPagamento || 0;
  const valorLiquidoPagamento = formData.valorLiquidoPagamento || 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pré-visualização do PDF</CardTitle>
        <CardDescription>Revise o conteúdo do documento.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="bg-white text-black p-8 rounded-md shadow-lg aspect-[1/1.414] overflow-y-auto font-serif text-[10px] leading-relaxed">
          <header className="text-center mb-6">
            <h2 className="text-sm font-bold uppercase tracking-wider">SINDICATO DOS PRODUTORES RURAIS DE JANAÚBA-MG</h2>
            <h3 className="text-sm font-bold uppercase mt-4">NOTA DE EMPENHO</h3>
          </header>

          <section>
            <p className="mb-4">
              O ordenador da despesa, para eleita da execução orçamentária, determina que seja empenhada neste exercício a importância abaixo descriminada:
            </p>

            <div className="flex justify-between items-end border-b border-black pb-1 mb-2">
                <span>Orçamento de: {formData.ano || '{Ano}'}</span>
                <span>Tipo: Ordinário</span>
            </div>
            <div className="border-b border-black pb-1 mb-2">
                Data: {formatDate(formData.dataCompetencia) || '{Data de Competência}'}
            </div>

            <div className="border-b border-black pb-1 mb-2">Categoria: {formData.categoria || '{Categoria}'}</div>
            <div className="border-b border-black pb-1 mb-2">Centro de Custo: {formData.centroDeCusto || '{Centro de Custo}'}</div>
            <div className="border-b border-black pb-1 mb-2">Descrição: {formData.descricao || '{Descrição}'}</div>
            <div className="border-b border-black pb-1 mb-2">Fornecedor: {formData.fornecedor || '{Fornecedor}'}</div>
            <div className="border-b border-black pb-1 mb-2">CNPJ/CPF: {formData.cnpjCpf || '{CNPJ/CPF}'}</div>

            <p className="mt-4">
              Pela presente fica empenhada a importância de R$ {formatCurrency(formData.valor)}, referente a despesa acima mencionada, da qual é dada plena quitação na data: {formatDate(formData.dataCompetencia) || '{Data de Competência}'}
            </p>

            <div className="mt-6 text-center">
                <p>Ordenador da Despesa: _________________________</p>
                <p className="text-xs">Paulo Cesar Mendes Alves (Presidente - CPF: 588.624.806-44)</p>
            </div>
          </section>

          <Separator className="my-4 bg-black" />

          <section className="text-center mb-4">
            <p>Sendo o saldo da dotação orçamentária o abaixo demonstrado:</p>
          </section>
          
          <div className="border-b border-black pb-1 mb-2">Dotação Orçamentária: {formData.dotacaoOrcamentaria || '{Dotação}'}</div>

          <section className="grid grid-cols-2 gap-x-8 text-xs my-4">
            <div>
              <p>Saldo Anterior: {formatCurrency(formData.saldoAnteriorDotacao)}</p>
              <p>Valor Empenhado: {formatCurrency(formData.valorEmpenhadoDotacao)}</p>
              <p>Saldo Atual: {formatCurrency(formData.saldoAtualDotacao)}</p>
            </div>
             <div>
              <p>Valor Liquidado: {formatCurrency(valorLiquidado)}</p>
              <p>Desconto: {formatCurrency(descontoPagamento)}</p>
              <p>Valor Líquido: {formatCurrency(valorLiquidoPagamento)}</p>
            </div>
          </section>

          <Separator className="my-4 bg-black" />
          
          <section className="grid grid-cols-2 gap-x-8 mt-6 text-xs">
            <div>
              <p className="font-bold mb-2">Assinaturas:</p>
              <p className="mt-8">_________________________</p>
              <p>Nome:</p>
              <p className="mt-2">CPF:</p>
              <p className="mt-2">Cargo:</p>
              <p className="mt-2">Data:</p>
            </div>
            <div>
              <p className="font-bold mb-2">&nbsp;</p>
              <p className="mt-8">_________________________</p>
              <p>Nome:</p>
              <p className="mt-2">CPF:</p>
              <p className="mt-2">Cargo:</p>
              <p className="mt-2">Data:</p>
            </div>
          </section>

           <Separator className="my-4 bg-black" />

            <section className="mt-4 text-xs">
                <p>Recebi(emos) a importância de R$ {formatCurrency(valor)}, refere a despesa acima mencionada, da qual e dada plena quitação na data:</p>
                <div className="mt-8">
                    <p>_________________________</p>
                    <p>Nome:</p>
                    <p className="mt-2">CPF:</p>
                </div>
            </section>
        </div>
      </CardContent>
    </Card>
  );
}
