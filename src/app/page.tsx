"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CustomizationForm, type FormData, formSchema } from "@/components/customization-form";
import Header from "@/components/header";
import { PdfPreview } from "@/components/pdf-preview";
import { TemplateSelector } from "@/components/template-selector";
import { Download } from "lucide-react";
import { templates } from "@/lib/templates";
import { generatePdf } from "@/lib/pdf-generator";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [selectedTemplate, setSelectedTemplate] = useState(templates[0].id);
  const [formData, setFormData] = useState<Partial<FormData>>({
    date: new Date().toISOString().split('T')[0],
    value: 0,
    creditorName: "",
    cnpjCpf: "",
  });
  const { toast } = useToast();

  const handleDownloadPdf = () => {
    const result = formSchema.safeParse(formData);

    if (!result.success) {
      toast({
        variant: "destructive",
        title: "Erro de Validação",
        description: "Por favor, preencha todos os campos corretamente antes de gerar o PDF.",
      });
      console.error(JSON.stringify(result.error.flatten().fieldErrors));
      return;
    }

    generatePdf(result.data, selectedTemplate);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="text-center mb-12">
            <h2 className="text-4xl font-bold font-headline">Gerador de Empenho</h2>
            <p className="text-lg text-muted-foreground mt-2">Crie e personalize seus documentos de empenho com facilidade.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-8">
            <TemplateSelector selectedTemplate={selectedTemplate} onTemplateChange={setSelectedTemplate} />
            <CustomizationForm 
                onFormChange={setFormData}
            />
          </div>

          <div className="sticky top-8">
            <PdfPreview formData={formData as FormData} templateId={selectedTemplate} />
             <Button onClick={handleDownloadPdf} className="w-full mt-4" size="lg">
              <Download className="mr-2 h-5 w-5" />
              Baixar PDF
            </Button>
          </div>
        </div>
      </main>
      <footer className="text-center p-4 mt-8 border-t border-border">
        <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} bpo.con. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
