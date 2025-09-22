"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from 'next/navigation'
import { Button } from "@/components/ui/button";
import { CustomizationForm, type FormData, formSchema } from "@/components/customization-form";
import Header from "@/components/header";
import { PdfPreview } from "@/components/pdf-preview";
import { Download } from "lucide-react";
import { generatePdf } from "@/lib/pdf-generator";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const searchParams = useSearchParams()

  const initialFormData: Partial<FormData> = {
    ano: new Date().getFullYear(),
    dataCompetencia: new Date().toISOString().split('T')[0],
    categoria: "",
    centroDeCusto: "",
    descricao: searchParams.get('descricao') || "",
    fornecedor: searchParams.get('fornecedor') || "",
    cnpjCpf: searchParams.get('cnpjCpf') || "",
    valor: Number(searchParams.get('valor')) || 0,
    desconto: 0,
  };

  const [formData, setFormData] = useState<Partial<FormData>>(initialFormData);
  const { toast } = useToast();

  const handleDownloadPdf = () => {
    const result = formSchema.safeParse(formData);

    if (!result.success) {
      const errorMessages = Object.values(result.error.flatten().fieldErrors).map(err => err.join(', ')).join('\n');
      toast({
        variant: "destructive",
        title: "Erro de Validação",
        description: "Por favor, preencha todos os campos corretamente: \n" + errorMessages,
      });
      console.error(JSON.stringify(result.error.flatten().fieldErrors));
      return;
    }

    generatePdf(result.data, 'template_unico');
  };
  
  // Effect to update form when query params change, if needed
  useEffect(() => {
     setFormData({
        ano: new Date().getFullYear(),
        dataCompetencia: new Date().toISOString().split('T')[0],
        categoria: "",
        centroDeCusto: "",
        descricao: searchParams.get('descricao') || "",
        fornecedor: searchParams.get('fornecedor') || "",
        cnpjCpf: searchParams.get('cnpjCpf') || "",
        valor: Number(searchParams.get('valor')) || 0,
        desconto: 0,
     })
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="text-center mb-12">
            <h2 className="text-4xl font-bold font-headline">Gerador de Nota de Empenho</h2>
            <p className="text-lg text-muted-foreground mt-2">Crie e personalize seus documentos de empenho com facilidade.</p>
        </div>
        
        <div className="text-center mb-8">
          <Link href="/contas" passHref>
            <Button variant="outline">Ver Contas Pagas do ERP</Button>
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-8">
            <CustomizationForm 
                key={JSON.stringify(initialFormData)} // Re-mount form on data change
                onFormChange={setFormData}
                initialData={initialFormData}
            />
          </div>

          <div className="sticky top-8">
            <PdfPreview formData={formData as FormData} templateId="template_unico" />
             <Button onClick={handleDownloadPdf} className="w-full mt-4" size="lg">
              <Download className="mr-2 h-5 w-5" />
              Baixar PDF
            </Button>
          </div>
        </div>
      </main>
      <footer className="text-center p-4 mt-8 border-t border-border">
        <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Sindicato dos Produtores Rurais de Janaúba-MG. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
