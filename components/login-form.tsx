"use client";

import { useActionState, useState } from "react";
import { Building2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  loginCompany,
  loginLeadership,
  type ActionState,
} from "@/app/actions/auth";
import { cn } from "@/lib/utils";

interface LoginFormProps {
  companies: { id: string; name: string }[];
}

type Mode = "company" | "leadership";

export function LoginForm({ companies }: LoginFormProps) {
  const [mode, setMode] = useState<Mode>("company");
  const [companyState, companyAction, companyPending] = useActionState(
    loginCompany,
    {} as ActionState
  );
  const [leadershipState, leadershipAction, leadershipPending] = useActionState(
    loginLeadership,
    {} as ActionState
  );

  const state = mode === "company" ? companyState : leadershipState;
  const pending = mode === "company" ? companyPending : leadershipPending;

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">FSY Planner 2027</CardTitle>
        <CardDescription>Planejamento de atividades do evento</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
          <button
            type="button"
            onClick={() => setMode("company")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors min-h-[44px]",
              mode === "company"
                ? "bg-background shadow text-foreground"
                : "text-muted-foreground"
            )}
          >
            <Building2 className="h-4 w-4" />
            Companhia
          </button>
          <button
            type="button"
            onClick={() => setMode("leadership")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors min-h-[44px]",
              mode === "leadership"
                ? "bg-background shadow text-foreground"
                : "text-muted-foreground"
            )}
          >
            <ShieldCheck className="h-4 w-4" />
            Liderança
          </button>
        </div>

        {state.error && (
          <p className="text-sm text-destructive">{state.error}</p>
        )}

        {mode === "company" ? (
          <form action={companyAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="companyId">Nome da Companhia</Label>
              <Select name="companyId">
                <SelectTrigger id="companyId" className="w-full">
                  <SelectValue placeholder="Selecione a companhia" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha da Companhia</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Digite a senha"
                required
              />
            </div>
            <Button type="submit" className="w-full" size="touch" disabled={pending}>
              {pending ? "Entrando..." : "Entrar"}
            </Button>
          </form>
        ) : (
          <form action={leadershipAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="voce@exemplo.com"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Digite a senha"
                required
              />
            </div>
            <Button type="submit" className="w-full" size="touch" disabled={pending}>
              {pending ? "Entrando..." : "Entrar"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
