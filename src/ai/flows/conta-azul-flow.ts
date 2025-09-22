'use server';
/**
 * @fileOverview Flow to interact with Conta Azul API.
 * 
 * - getContasPagas - Fetches paid bills from Conta Azul.
 * - ContaAzulParams - Input type for getContasPagas.
 * - ContaAPagar - The type for a single payable account item.
 * - ContasAPagarResponse - The full response type from the API.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { cookies } from 'next/headers';


const NegociadorSchema = z.object({
    id: z.string().optional(),
    nome: z.string().optional(),
    documento: z.string().optional(),
});

const ContaAPagarSchema = z.object({
  id: z.string(),
  descricao: z.string().optional(),
  data_vencimento: z.string().optional(),
  status: z.string(),
  total: z.number().optional(),
  nao_pago: z.number().optional(),
  pago: z.number().optional(),
  data_criacao: z.string().optional(),
  data_alteracao: z.string().optional(),
  fornecedor: NegociadorSchema.optional(),
});

const ContasAPagarResponseSchema = z.object({
  itens_totais: z.number(),
  itens: z.array(ContaAPagarSchema),
  totais: z.object({
    ativo: z.number(),
    inativo: z.number(),
    todos: z.number(),
  }).optional(),
});

const ContaAzulParamsSchema = z.object({
    pagina: z.number().optional().default(1),
    tamanho_pagina: z.number().optional().default(20),
    data_vencimento_de: z.string(),
    data_vencimento_ate: z.string(),
    status: z.array(z.string()).optional(),
});

export type ContaAPagar = z.infer<typeof ContaAPagarSchema>;
export type ContasAPagarResponse = z.infer<typeof ContasAPagarResponseSchema>;
export type ContaAzulParams = z.infer<typeof ContaAzulParamsSchema>;

// Mock data that conforms to the schema
const mockData: ContasAPagarResponse = {
    itens_totais: 2,
    itens: [
        {
            id: 'd7a7f8f0-1b1c-4e1e-9d8a-6b3e4f5g6h7i',
            descricao: 'Compra de material de escritório (Exemplo)',
            data_vencimento: '2024-07-20',
            status: 'PAGO',
            total: 150.75,
            nao_pago: 0,
            pago: 150.75,
            data_criacao: '2024-07-01T10:00:00Z',
            data_alteracao: '2024-07-20T11:30:00Z',
            fornecedor: {
                id: 'forn-123',
                nome: 'Papelaria Central',
                documento: '12.345.678/0001-99'
            }
        },
        {
            id: 'e8b8g9g1-2c2d-5f2f-0e9b-7c4f5g6h7i8j',
            descricao: 'Serviço de manutenção de ar condicionado (Exemplo)',
            data_vencimento: '2024-07-22',
            status: 'PAGO',
            total: 450.00,
            nao_pago: 0,
            pago: 450.00,
            data_criacao: '2024-07-05T14:00:00Z',
            data_alteracao: '2024-07-22T09:00:00Z',
            fornecedor: {
                id: 'forn-456',
                nome: 'Refrigeração TOP',
                documento: '98.765.432/0001-11'
            }
        }
    ],
    totais: { ativo: 2, inativo: 0, todos: 2 }
};


const fetchContasAPagarFlow = ai.defineFlow(
    {
        name: 'fetchContasAPagarFlow',
        inputSchema: ContaAzulParamsSchema,
        outputSchema: ContasAPagarResponseSchema,
    },
    async (params) => {
        // Try to get access token from cookie first
        const cookieStore = cookies();
        const accessTokenFromCookie = cookieStore.get('conta_azul_access_token')?.value;

        // Fallback to environment variable if not in cookie
        const accessToken = accessTokenFromCookie || process.env.CONTA_AZUL_ACCESS_TOKEN;
        
        if (!accessToken || accessToken === 'DUMMY_TOKEN') {
            console.warn("Conta Azul access token não encontrado. Usando dados de exemplo.");
            return mockData;
        }

        const baseUrl = process.env.CONTA_AZUL_API_BASE_URL;
        if (!baseUrl) {
             console.error("Conta Azul API base URL is not configured.");
             throw new Error("A URL da API do Conta Azul não está configurada.");
        }
        
        const url = new URL(`${baseUrl}/v1/financeiro/eventos-financeiros/contas-a-pagar/buscar`);
        
        // Append params to URL
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined) {
                if (Array.isArray(value)) {
                    value.forEach(v => url.searchParams.append(key, v));
                } else {
                    url.searchParams.append(key, String(value));
                }
            }
        });

        try {
            const response = await fetch(url.toString(), {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const errorBody = await response.text();
                console.error(`API Error: ${response.status} ${response.statusText}`, errorBody);
                throw new Error(`Falha na chamada da API: ${response.statusText}. Verifique o token de acesso. Usando dados de exemplo.`);
            }

            const data = await response.json();
            
            // Validate data with Zod schema
            const parsedData = ContasAPagarResponseSchema.safeParse(data);
            if (!parsedData.success) {
                console.error("Zod validation error:", parsedData.error);
                throw new Error("A resposta da API não corresponde ao formato esperado.");
            }

            return parsedData.data;

        } catch (error: any) {
            console.error("Error fetching data from Conta Azul API, returning mock data.", error);
            // Fallback to mock data in case of any error
            throw new Error(`Erro ao buscar dados do Conta Azul: ${error.message}`);
        }
    }
);


export async function getContasPagas(params: ContaAzulParams): Promise<ContasAPagarResponse> {
    const apiParams: ContaAzulParams = {
        ...params,
        status: ['PAGO']
    };
    try {
        return await fetchContasAPagarFlow(apiParams);
    } catch (error) {
        console.warn("Falling back to mock data due to an error in fetchContasAPagarFlow.", error);
        return mockData;
    }
}