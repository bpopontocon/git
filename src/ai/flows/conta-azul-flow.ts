'use server';
/**
 * @fileOverview Flow to interact with Conta Azul API.
 * 
 * - getPaidBills: Fetches paid bills from the Conta Azul API.
 * - ContaAPagar: The type for a bill.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const NegociadorSchema = z.object({
  id: z.string().optional(),
  nome: z.string().optional(),
});

const ContaAPagarSchema = z.object({
  id: z.string(),
  descricao: z.string(),
  data_vencimento: z.string(),
  status: z.string(),
  total: z.number(),
  fornecedor: NegociadorSchema.optional(),
});

export type ContaAPagar = z.infer<typeof ContaAPagarSchema>;

const ContaAzulResponseSchema = z.object({
  itens: z.array(ContaAPagarSchema),
});

async function getAccessToken(): Promise<string> {
    const clientId = process.env.CONTA_AZUL_CLIENT_ID;
    const clientSecret = process.env.CONTA_AZUL_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
        throw new Error('Missing Conta Azul credentials in .env file');
    }
    
    // In a real application, you would implement the full OAuth2 flow.
    // For this prototype, we'll assume a placeholder token.
    // This is a critical security step that needs a proper implementation.
    return "DUMMY_ACCESS_TOKEN";
}


const getPaidBillsFlow = ai.defineFlow(
  {
    name: 'getPaidBillsFlow',
    inputSchema: z.void(),
    outputSchema: z.array(ContaAPagarSchema),
  },
  async () => {
    const accessToken = await getAccessToken();
    const apiUrl = process.env.CONTA_AZUL_API_URL;
    
    if (!apiUrl) {
        throw new Error('Missing CONTA_AZUL_API_URL in .env file');
    }

    const today = new Date();
    const oneYearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
    
    const dataVencimentoDe = oneYearAgo.toISOString().split('T')[0];
    const dataVencimentoAte = today.toISOString().split('T')[0];


    // This endpoint call is based on the provided OpenAPI spec.
    // It's a placeholder and might need adjustments for the real API.
    // The authentication part especially is simplified.
    const url = new URL(`${apiUrl}/v1/financeiro/eventos-financeiros/contas-a-pagar/buscar`);
    url.searchParams.append('pagina', '1');
    url.searchParams.append('tamanho_pagina', '100');
    url.searchParams.append('data_vencimento_de', dataVencimentoDe);
    url.searchParams.append('data_vencimento_ate', dataVencimentoAte);
    url.searchParams.append('status', 'RECEBIDO');

    try {
        const response = await fetch(url.toString(), {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`API request failed with status ${response.status}: ${errorBody}`);
        }

        const rawData = await response.json();
        const parsedData = ContaAzulResponseSchema.safeParse(rawData);

        if (!parsedData.success) {
            console.error("Zod validation error:", parsedData.error.errors);
            throw new Error('Failed to validate data from Conta Azul API.');
        }

        return parsedData.data.itens;
    } catch (error) {
        console.error("Error fetching from Conta Azul API:", error);
        // Returning mock data on error to allow UI to function.
        // In a real scenario, you'd handle this error more gracefully.
        return [
            { id: "1", fornecedor: { nome: "Empresa Mock LTDA" }, data_vencimento: "2024-07-20", total: 1500.00, status: "RECEBIDO", descricao: "Compra de material de escritório" },
            { id: "2", fornecedor: { nome: "Serviços Mock S.A." }, data_vencimento: "2024-07-18", total: 4200.50, status: "RECEBIDO", descricao: "Manutenção de equipamentos" },
        ]
    }
  }
);


export async function getPaidBills(): Promise<ContaAPagar[]> {
  return getPaidBillsFlow();
}