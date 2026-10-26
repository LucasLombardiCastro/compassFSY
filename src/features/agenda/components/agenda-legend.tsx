import { Card, CardContent } from "@/components/ui/card";

const LEGEND = [
  {
    color: "#7DE3F4",
    label: "Azul",
    description: "Devocionais ou atividades com todos os jovens juntos",
  },
  {
    color: "#F68D2E",
    label: "Laranja",
    description: "Logística, alimentação ou outros",
  },
  {
    color: "#6DB344",
    label: "Verde",
    description: "Reuniões de equipe",
  },
  {
    color: "#E10F54",
    label: "Vermelho",
    description: "Atividade dos jovens",
  },
] as const;

export function AgendaLegend() {
  return (
    <Card className="shadow-soft border-border/60">
      <CardContent className="p-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Legenda das cores
        </p>
        <ul className="mt-2.5 grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {LEGEND.map((item) => (
            <li key={item.label} className="flex items-start gap-2.5 text-sm">
              <span
                className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
                aria-hidden
              />
              <span>
                <span className="font-semibold">{item.label}</span>
                <span className="text-muted-foreground">
                  {" "}
                  — {item.description}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
