import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { font } from './font';

// Define the type for the form data used in PDF generation
export type FormData = {
  ano: number;
  dataCompetencia: string;
  categoria: string;
  centroDeCusto: string;
  descricao: string;
  fornecedor: string;
  cnpjCpf: string;
  valor: number;
  desconto: number;
  dotacaoOrcamentaria: string;
  saldoAnteriorDotacao: number;
  valorEmpenhadoDotacao: number;
  saldoAtualDotacao: number;
  valorLiquidadoPagamento: number;
  descontoPagamento: number;
  valorLiquidoPagamento: number;
};


declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export const generatePdf = (formData: FormData, templateId: string) => {
    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();

    try {
        if (font) {
            doc.addFileToVFS("Prompt-Regular.ttf", font);
            doc.addFont("Prompt-Regular.ttf", "Prompt", "normal");
            doc.setFont("Prompt");
        }
    } catch (e) {
        console.error("Could not add font, using default:", e);
    }
    
    const formatCurrency = (value?: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
    const formatDate = (dateString?: string) => dateString ? new Date(dateString + 'T00:00:00').toLocaleDateString('pt-BR') : '...';

    const valor = formData.valor || 0;
    const valorLiquidado = formData.valorLiquidadoPagamento || 0;
    const descontoPagamento = formData.descontoPagamento || 0;
    const valorLiquidoPagamento = formData.valorLiquidoPagamento || 0;

    // Header
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text("SINDICATO DOS PRODUTORES RURAIS DE JANAÚBA-MG", pageWidth / 2, 15, { align: "center" });
    doc.text("NOTA DE EMPENHO", pageWidth / 2, 25, { align: "center" });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);

    // Body
    let yPos = 35;
    const text = "O ordenador da despesa, para eleita da execução orçamentária, determina que seja empenhada neste exercício a importância abaixo descriminada:";
    const splitText = doc.splitTextToSize(text, pageWidth - 28);
    doc.text(splitText, 14, yPos);
    yPos += (splitText.length * 5) + 5;

    // Details section
    const startX = 14;
    const endX = pageWidth - 14;
    
    doc.line(startX, yPos, endX, yPos); // Top line
    yPos += 5;
    doc.text(`Orçamento de: ${formData.ano}`, startX, yPos);
    doc.text(`Tipo: Ordinário`, endX, yPos, { align: 'right' });
    yPos += 5;
    doc.line(startX, yPos, endX, yPos);
    yPos += 5;
    doc.text(`Data: ${formatDate(formData.dataCompetencia)}`, startX, yPos);
    yPos += 5;
    doc.line(startX, yPos, endX, yPos);
    yPos += 5;
    doc.text(`Categoria: ${formData.categoria}`, startX, yPos);
    yPos += 5;
    doc.line(startX, yPos, endX, yPos);
    yPos += 5;
    doc.text(`Centro de Custo: ${formData.centroDeCusto}`, startX, yPos);
    yPos += 5;
    doc.line(startX, yPos, endX, yPos);
    yPos += 5;
    const descLines = doc.splitTextToSize(`Descrição: ${formData.descricao}`, endX - startX);
    doc.text(descLines, startX, yPos);
    yPos += (descLines.length * 5);
    doc.line(startX, yPos, endX, yPos);
    yPos += 5;
    doc.text(`Fornecedor: ${formData.fornecedor}`, startX, yPos);
    yPos += 5;
    doc.line(startX, yPos, endX, yPos);
    yPos += 5;
    doc.text(`CNPJ/CPF: ${formData.cnpjCpf}`, startX, yPos);
    yPos += 5;
    doc.line(startX, yPos, endX, yPos);
    yPos += 8;

    const text2 = `Pela presente fica empenhada a importância de ${formatCurrency(formData.valor)}, referente a despesa acima mencionada, da qual é dada plena quitação na data: ${formatDate(formData.dataCompetencia)}`;
    const splitText2 = doc.splitTextToSize(text2, pageWidth - 28);
    doc.text(splitText2, 14, yPos);
    yPos += (splitText2.length * 5) + 10;
    
    // Ordenador
    doc.text("________________________________________", pageWidth / 2, yPos, { align: "center"});
    yPos += 5;
    doc.setFontSize(8);
    doc.text("Paulo Cesar Mendes Alves (Presidente - CPF: 588.624.806-44)", pageWidth / 2, yPos, { align: "center"});
    yPos += 10;
    doc.setFontSize(9);

    // Saldo section
    doc.setLineDash([1, 1], 0);
    doc.line(startX, yPos, endX, yPos);
    doc.setLineDash([], 0);
    yPos += 5;
    doc.text("Sendo o saldo da dotação orçamentária o abaixo demonstrado:", pageWidth / 2, yPos, { align: "center"});
    yPos += 5;
    
    doc.line(startX, yPos, endX, yPos);
    yPos += 5;
    doc.text(`Dotação Orçamentária: ${formData.dotacaoOrcamentaria || ''}`, startX, yPos);
    yPos += 5;
    doc.line(startX, yPos, endX, yPos);
    yPos += 5;


    doc.text(`Saldo Anterior: ${formatCurrency(formData.saldoAnteriorDotacao)}`, startX, yPos);
    doc.text(`Valor Liquidado: ${formatCurrency(valorLiquidado)}`, pageWidth / 2 + 5, yPos);
    yPos += 5;
    doc.text(`Valor Empenhado: ${formatCurrency(formData.valorEmpenhadoDotacao)}`, startX, yPos);
    doc.text(`Desconto: ${formatCurrency(descontoPagamento)}`, pageWidth / 2 + 5, yPos);
    yPos += 5;
    doc.text(`Saldo Atual: ${formatCurrency(formData.saldoAtualDotacao)}`, startX, yPos);
    doc.text(`Valor Líquido: ${formatCurrency(valorLiquidoPagamento)}`, pageWidth / 2 + 5, yPos);
    yPos += 8;

    // Assinaturas
    doc.setLineDash([1, 1], 0);
    doc.line(startX, yPos, endX, yPos);
    doc.setLineDash([], 0);
    yPos += 5;
    doc.text("Assinaturas:", startX, yPos);
    yPos += 8;

    const col1X = startX + 5;
    const col2X = pageWidth / 2 + 5;
    doc.text("____________________________", col1X, yPos);
    doc.text("____________________________", col2X, yPos);
    yPos += 5;
    doc.text("Nome:", col1X, yPos);
    doc.text("Nome:", col2X, yPos);
    yPos += 5;
    doc.text("CPF:", col1X, yPos);
    doc.text("CPF:", col2X, yPos);
    yPos += 5;
    doc.text("Cargo:", col1X, yPos);
    doc.text("Cargo:", col2X, yPos);
    yPos += 5;
    doc.text("Data:", col1X, yPos);
    doc.text("Data:", col2X, yPos);
    yPos += 10;

    // Recebi
    doc.setLineDash([1, 1], 0);
    doc.line(startX, yPos, endX, yPos);
    doc.setLineDash([], 0);
    yPos += 5;
    const text3 = `Recebi(emos) a importância de ${formatCurrency(valor)}, refere a despesa acima mencionada, da qual e dada plena quitação na data:`;
    const splitText3 = doc.splitTextToSize(text3, pageWidth - 28);
    doc.text(splitText3, startX, yPos);
    yPos += (splitText3.length * 5) + 8;
    doc.text("____________________________", startX, yPos);
    yPos += 5;
    doc.text("Nome:", startX, yPos);
    yPos += 5;
    doc.text("CPF:", startX, yPos);
    
    doc.save(`empenho_${formData.fornecedor?.replace(/\s/g, '_') || 'documento'}.pdf`);
}
