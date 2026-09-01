import { Building2, CheckCircle2, Circle, MapPin } from "lucide-react";
import type { CompanyPlansData } from "@/app/agenda/page";
import { formatTime } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export function CompanyPlansView({
  companies,
}: {
  companies: CompanyPlansData[];
}) {
  if (companies.length === 0) {
    return (
      <section>
        <h2 className="text-2xl font-bold tracking-tight">
          Planejamento das companhias
        </h2>
        <p className="mt-2 text-muted-foreground">
          Nenhuma companhia atribuída a você.
        </p>
      </section>
    );
  }

  return (
    <section>
      <h2 className="text-2xl font-bold tracking-tight">
        Planejamento das companhias
      </h2>
      <p className="mt-1 text-muted-foreground">
        Acompanhe o planejamento das suas companhias
      </p>

      <div className="mt-4">
        <Accordion type="single" collapsible className="w-full">
          {companies.map((company) => {
            const totalPlans = company.events.reduce(
              (acc, e) => acc + e.plans.length,
              0
            );
            const donePlans = company.events.reduce(
              (acc, e) =>
                acc + e.plans.filter((p) => p.isCompleted).length,
              0
            );
            const pct = totalPlans === 0 ? 0 : Math.round((donePlans / totalPlans) * 100);

            return (
              <AccordionItem
                key={company.id}
                value={company.id}
                className="border-border/60"
              >
                <AccordionTrigger className="py-4">
                  <span className="flex items-center gap-2.5">
                    <Building2 className="h-4 w-4 text-brand-magenta" />
                    <span className="font-semibold">{company.name}</span>
                  </span>
                  <Badge variant={pct >= 50 ? "secondary" : "destructive"}>
                    {pct}%
                  </Badge>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 pb-2">
                    {company.events.length === 0 && (
                      <p className="text-sm text-muted-foreground">
                        Nenhuma atividade de companhia cadastrada.
                      </p>
                    )}
                    {company.events.map((event) => (
                      <Card
                        key={event.id}
                        className="overflow-hidden border-border/60 shadow-soft"
                      >
                        <div
                          className="h-1"
                          style={{ backgroundColor: event.color_code }}
                        />
                        <CardContent className="p-4">
                          <p className="font-semibold">{event.title}</p>
                          <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5" />
                            {formatTime(event.start_time)} · {event.location}
                          </p>
                          <div className="mt-3 space-y-2">
                            {event.plans.map((plan) => (
                              <div
                                key={plan.consultantIndex}
                                className="rounded-lg bg-muted/60 p-3"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                    {plan.consultantName}
                                  </span>
                                  {plan.isCompleted ? (
                                    <CheckCircle2 className="h-4 w-4 text-brand-green" />
                                  ) : (
                                    <Circle className="h-4 w-4 text-muted-foreground/40" />
                                  )}
                                </div>
                                <p className="mt-1.5 whitespace-pre-wrap text-sm">
                                  {plan.planningText.trim() ||
                                    "Sem planejamento registrado."}
                                </p>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </div>
    </section>
  );
}
