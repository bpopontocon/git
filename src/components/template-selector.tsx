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
  return (
    <Card>
      <CardHeader>
        <CardTitle>1. Selecionar Template</CardTitle>
        <CardDescription>Escolha um modelo de empenho para começar.</CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup
          value={selectedTemplate}
          onValueChange={onTemplateChange}
          className="space-y-4"
        >
          {templates.map((template) => (
            <div key={template.id} className="flex items-start space-x-4 p-4 rounded-md border border-border has-[:checked]:border-accent has-[:checked]:bg-accent/10 transition-colors">
              <RadioGroupItem value={template.id} id={template.id} className="mt-1"/>
              <Label htmlFor={template.id} className="w-full cursor-pointer">
                <span className="font-semibold block">{template.name}</span>
                <span className="text-sm text-muted-foreground font-normal">{template.description}</span>
              </Label>
            </div>
          ))}
        </RadioGroup>
      </CardContent>
    </Card>
  );
}
