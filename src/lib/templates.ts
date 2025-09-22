export type Template = {
  id: string;
  name: string;
  description: string;
};

export const templates: Template[] = [
  {
    id: 'empenho_padrao',
    name: 'Empenho Padrão',
    description: 'Modelo básico para notas de empenho.',
  },
  {
    id: 'empenho_servicos',
    name: 'Empenho de Serviços',
    description: 'Modelo específico para contratação de serviços.',
  },
  {
    id: 'empenho_material',
    name: 'Empenho de Material',
    description: 'Modelo para aquisição de materiais de consumo.',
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
