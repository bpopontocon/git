export type Template = {
  id: string;
  name: string;
  description: string;
};

export const templates: Template[] = [
  {
    id: 'template_unico',
    name: 'Nota de Empenho - Padrão Sindicato',
    description: 'Modelo oficial para notas de empenho do Sindicato dos Produtores Rurais de Janaúba-MG.',
  },
];

export type ExpenseCategory = {
    id: string;
    name: string;
}

export const expenseCategories: ExpenseCategory[] = [
    { id: 'material', name: 'Material de Consumo' },
    { id: 'servicos', name: 'Serviços de Terceiros' },
    { id: 'equipamentos', name: 'Equipamentos e Material Permanente' },
    { id: 'diarias', name: 'Diárias' },
];
