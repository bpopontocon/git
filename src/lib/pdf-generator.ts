import jsPDF from 'jspdf';
import 'jspdf-autotable';
import type { FormData } from '@/components/customization-form';
import { templates, expenseCategories } from '@/lib/templates';
import { font } from './font'; // A custom base64 encoded font file would be better, but for now we rely on standard fonts

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export const generatePdf = (formData: FormData, templateId: string) => {
    const doc = new jsPDF();

    // Add Prompt font if available, otherwise use default
    try {
        if (font) {
            doc.addFileToVFS("Prompt-Regular.ttf", font);
            doc.addFont("Prompt-Regular.ttf", "Prompt", "normal");
            doc.setFont("Prompt");
        }
    } catch (e) {
        console.error("Could not add font:", e);
        // Continue with default font
    }


    const template = templates.find(t => t.id === templateId);
    const category = expenseCategories.find(c => c.id === formData.expenseCategory);
    const formattedValue = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(formData.value || 0);
    const formattedDate = formData.date ? new Date(formData.date + 'T00:00:00').toLocaleDateString('pt-BR') : '...';

    doc.setFontSize(18);
    doc.text("NOTA DE EMPENHO", 105, 20, { align: "center" });

    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(template?.name || '', 105, 28, { align: "center" });

    doc.autoTable({
        startY: 40,
        head: [['Credor', 'CNPJ/CPF']],
        body: [[formData.creditorName, formData.cnpjCpf]],
        theme: 'grid',
        styles: { font: "Helvetica", fontStyle: 'normal' }
    });

    let finalY = (doc as any).lastAutoTable.finalY;

    doc.autoTable({
        startY: finalY + 5,
        head: [['Data', 'Valor', 'Categoria']],
        body: [[formattedDate, formattedValue, category?.name || '...']],
        theme: 'grid',
        styles: { font: "Helvetica", fontStyle: 'normal' }
    });

    finalY = (doc as any).lastAutoTable.finalY;
    
    doc.setFontSize(11);
    doc.setTextColor(0,0,0);
    const text = `Pelo presente documento, fica empenhada a favor do credor acima qualificado, a importância de ${formattedValue}, para fazer face à despesa com ${category?.name?.toLowerCase() || '...'}.`;
    const splitText = doc.splitTextToSize(text, 180);
    doc.text(splitText, 14, finalY + 15);

    const signatureY = finalY > 200 ? 250 : finalY + 60;

    doc.text("____________________________", 30, signatureY);
    doc.text("Ordenador de Despesa", 40, signatureY + 5);
    
    doc.text("____________________________", 115, signatureY);
    doc.text("Credor", 135, signatureY + 5);

    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text(`bpo.con - Gerado em ${new Date().toLocaleDateString('pt-BR')}`, 105, 290, { align: 'center'});

    doc.save(`empenho_${formData.creditorName?.replace(/\s/g, '_') || 'documento'}.pdf`);
}
