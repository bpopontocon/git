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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { expenseCategories } from "@/lib/templates";

export const formSchema = z.object({
  creditorName: z.string().min(2, "O nome deve ter pelo menos 2 caracteres."),
  cnpjCpf: z.string().min(11, "CNPJ/CPF inválido.").max(18, "CNPJ/CPF inválido."),
  expenseCategory: z.string({ required_error: "Selecione uma categoria." }),
  value: z.coerce.number().positive("O valor deve ser positivo."),
  date: z.string().refine((val) => val && !isNaN(Date.parse(val)), { message: "Data inválida" })
});

export type FormData = z.infer<typeof formSchema>;

type CustomizationFormProps = {
  onFormChange: Dispatch<SetStateAction<Partial<FormData>>>;
};

export function CustomizationForm({ onFormChange }: CustomizationFormProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      creditorName: "",
      cnpjCpf: "",
      value: 0,
      date: new Date().toISOString().split('T')[0],
    },
    mode: "onChange"
  });

  React.useEffect(() => {
    const subscription = form.watch((value) => {
        onFormChange(value);
    });
    return () => subscription.unsubscribe();
  }, [form, onFormChange]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>2. Customizar Campos</CardTitle>
        <CardDescription>Preencha os detalhes do empenho.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form className="space-y-6">
            <FormField
              control={form.control}
              name="creditorName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Credor</FormLabel>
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
                name="value"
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
                name="date"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Data de Emissão</FormLabel>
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
              name="expenseCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria da Despesa</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma categoria" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {expenseCategories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
