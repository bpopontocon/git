"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import type { Dispatch, SetStateAction } from "react";
import React from "react";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export const formSchema = z.object({
  ano: z.coerce.number().min(1900, "Ano inválido."),
  dataCompetencia: z.string().refine((val) => val && !isNaN(Date.parse(val)), { message: "Data inválida" }),
  categoria: z.string().min(1, "Campo obrigatório."),
  centroDeCusto: z.string().min(1, "Campo obrigatório."),
  descricao: z.string().min(1, "Campo obrigatório."),
  fornecedor: z.string().min(2, "O nome deve ter pelo menos 2 caracteres."),
  cnpjCpf: z.string().min(11, "CNPJ/CPF inválido.").max(18, "CNPJ/CPF inválido."),
  valor: z.coerce.number().positive("O valor deve ser positivo."),
  desconto: z.coerce.number().min(0, "O desconto não pode ser negativo.").optional().default(0),
  dotacaoOrcamentaria: z.string().optional(),
  saldoAnteriorDotacao: z.coerce.number().optional(),
  valorEmpenhadoDotacao: z.coerce.number().optional(),
  saldoAtualDotacao: z.coerce.number().optional(),
  valorLiquidadoPagamento: z.coerce.number().optional(),
  descontoPagamento: z.coerce.number().optional(),
  valorLiquidoPagamento: z.coerce.number().optional(),
});

export type FormData = z.infer<typeof formSchema>;

type CustomizationFormProps = {
  onFormChange: Dispatch<SetStateAction<Partial<FormData>>>;
  initialData?: Partial<FormData>;
};

export function CustomizationForm({ onFormChange, initialData }: CustomizationFormProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      ano: new Date().getFullYear(),
      dataCompetencia: new Date().toISOString().split('T')[0],
      categoria: "",
      centroDeCusto: "",
      descricao: "",
      fornecedor: "",
      cnpjCpf: "",
      valor: 0,
      desconto: 0,
      dotacaoOrcamentaria: "",
      saldoAnteriorDotacao: 0,
      valorEmpenhadoDotacao: 0,
      saldoAtualDotacao: 0,
      valorLiquidadoPagamento: 0,
      descontoPagamento: 0,
      valorLiquidoPagamento: 0,
    },
    mode: "onChange"
  });

  React.useEffect(() => {
    const subscription = form.watch((value) => {
        onFormChange(value);
    });
    return () => subscription.unsubscribe();
  }, [form, onFormChange]);
  
  React.useEffect(() => {
    if (initialData) {
      form.reset(initialData);
    }
  }, [initialData, form]);

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>Detalhes do Empenho</CardTitle>
        <CardDescription>Preencha os detalhes para gerar o documento.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="ano"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Orçamento de (Ano)</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="Ano" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="dataCompetencia"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Data de Competência</FormLabel>
                        <FormControl>
                            <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
                />
            </div>
             <FormField
              control={form.control}
              name="categoria"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Material de Consumo" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="centroDeCusto"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Centro de Custo</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Administrativo" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="descricao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Descrição detalhada da despesa" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="fornecedor"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fornecedor</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome da empresa ou pessoa" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="cnpjCpf"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>CNPJ / CPF</FormLabel>
                  <FormControl>
                    <Input placeholder="00.000.000/0000-00" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="valor"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Valor (R$)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="1000.00" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="desconto"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Desconto (R$)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>

    <Card>
        <CardHeader>
            <CardTitle>Dotação Orçamentária</CardTitle>
        </CardHeader>
        <CardContent>
            <Form {...form}>
            <form className="space-y-6">
                <FormField
                    control={form.control}
                    name="dotacaoOrcamentaria"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Dotação Orçamentária</FormLabel>
                        <FormControl>
                            <Input placeholder="Dotação" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                        control={form.control}
                        name="saldoAnteriorDotacao"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Saldo Anterior</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="0.00" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="valorEmpenhadoDotacao"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Valor Empenhado</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="0.00" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="saldoAtualDotacao"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Saldo Atual</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="0.00" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
            </form>
            </Form>
        </CardContent>
    </Card>

    <Card>
        <CardHeader>
            <CardTitle>Pagamento</CardTitle>
        </CardHeader>
        <CardContent>
            <Form {...form}>
             <form className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                        control={form.control}
                        name="valorLiquidadoPagamento"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Valor Liquidado</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="0.00" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="descontoPagamento"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Desconto</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="0.00" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="valorLiquidoPagamento"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Valor Líquido</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="0.00" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
             </form>
            </Form>
        </CardContent>
    </Card>
    </>
  );
}
