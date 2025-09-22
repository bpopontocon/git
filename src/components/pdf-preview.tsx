import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { FormData } from "./customization-form";
import { templates, expenseCategories } from "@/lib/templates";

type PdfPreviewProps = {
  formData: Partial<FormData>;
  templateId: string;
};

export function PdfPreview({ formData, templateId }: PdfPreviewProps) {
  const template = templates.find(t => t.id === templateId);
  const category = expenseCategories.find(c => c.id === formData.expenseCategory);
  const formattedValue = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(formData.value || 0);
  const formattedDate = formData.date ? new Date(formData.date + 'T00:00:00').toLocaleDateString('pt-BR') : '...';

  return (
    <Card>
      <CardHeader>
        <CardTitle>3. Pré-visualização</CardTitle>
        <CardDescription>Revise o conteúdo do documento.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="bg-white text-black p-8 rounded-md shadow-lg aspect-[1/1.414] overflow-y-auto font-serif text-sm">
          <header className="text-center mb-8">
            <h2 className="text-xl font-bold uppercase tracking-wider">Nota de Empenho</h2>
            <p className="text-xs text-gray-600">{template?.name}</p>
          </header>

          <section>
            <div className="border border-gray-300 rounded p-4">
                <h3 className="font-bold mb-2">Detalhes do Credor</h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  <div><strong>Credor:</strong><br/>{formData.creditorName || '...'}</div>
                  <div><strong>CNPJ/CPF:</strong><br/>{formData.cnpjCpf || '...'}</div>
                </div>
            </div>

            <div className="border border-gray-300 rounded p-4 mt-4">
                 <h3 className="font-bold mb-2">Detalhes da Despesa</h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                    <div><strong>Data:</strong><br/>{formattedDate}</div>
                    <div><strong>Valor:</strong><br/>{formattedValue}</div>
                    <div className="col-span-2"><strong>Categoria:</strong><br/>{category?.name || '...'}</div>
                </div>
            </div>
            
            <Separator className="my-6 bg-gray-200"/>

            <div>
              <p>
                Pelo presente documento, fica empenhada a favor do credor acima qualificado, a importância de <strong className="font-bold">{formattedValue}</strong>, para fazer face à despesa com {category?.name?.toLowerCase() || '...'}.
              </p>
            </div>
          </section>

          <footer className="mt-24 text-center text-xs text-gray-700">
            <div className="flex justify-around items-start">
                <div className="w-2/5">
                    <div className="border-t border-black w-full mx-auto pt-1">
                        Assinatura do Ordenador de Despesa
                    </div>
                </div>
                <div className="w-2/5">
                    <div className="border-t border-black w-full mx-auto pt-1">
                        Assinatura do Credor
                    </div>
                </div>
            </div>
            <p className="mt-8">bpo.con - Gerado em {new Date().toLocaleDateString('pt-BR')}</p>
          </footer>
        </div>
      </CardContent>
    </Card>
  );
}
