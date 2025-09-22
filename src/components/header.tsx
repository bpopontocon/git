import { FileText } from 'lucide-react';

export default function Header() {
  return (
    <header className="p-4 border-b border-border shadow-md">
      <div className="container mx-auto flex items-center gap-3">
        <div className="bg-accent p-2 rounded-md">
            <FileText className="h-6 w-6 text-accent-foreground" />
        </div>
        <h1 className="text-2xl font-bold font-headline text-foreground">Gerador de Empenho</h1>
      </div>
    </header>
  );
}
