"use client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { templates } from "@/lib/templates";

type TemplateSelectorProps = {
  selectedTemplate: string;
  onTemplateChange: (templateId: string) => void;
};

export function TemplateSelector({ selectedTemplate, onTemplateChange }: TemplateSelectorProps) {
  // Since there is only one template, we can simplify this component or even remove it.
  // For now, let's just display it without interaction.
  if (templates.length === 0) {
    return null;
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>1. Template Selecionado</CardTitle>
        <CardDescription>O modelo de empenho padrão será utilizado.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-start space-x-4 p-4 rounded-md border border-accent bg-accent/10">
            <div className="w-full">
                <span className="font-semibold block">{templates[0].name}</span>
                <span className="text-sm text-muted-foreground font-normal">{templates[0].description}</span>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
