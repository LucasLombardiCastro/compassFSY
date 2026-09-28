"use client";

import { useActionState, useState } from "react";
import { motion } from "framer-motion";
import { Building2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { MiniTempleSpinner } from "@/components/brand-logos";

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
    <Card className="shadow-pop border-border/60">
      <CardHeader className="text-center pb-4">
        <CardTitle className="font-display text-xl">Entrar</CardTitle>
        <CardDescription>Escolha seu tipo de acesso</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1">
            {(
              [
                { value: "company", label: "Consultores", icon: Building2 },
                { value: "leadership", label: "Coordenadores", icon: ShieldCheck },
              ] as const
            ).map(({ value, label, icon: Icon }) => {
              const active = mode === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMode(value)}
                  className={cn(
                    "relative flex min-h-[44px] items-center justify-center gap-2 rounded-full px-3 py-2.5 text-sm font-semibold transition-colors",
                    active ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="login-mode-pill"
                      className="absolute inset-0 rounded-full bg-card shadow-soft"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          {state.error && (
            <p className="text-sm font-medium text-destructive">{state.error}</p>
          )}

          {mode === "company" ? (
            <form action={companyAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="companyId">Nome da Companhia</Label>
                <Select name="companyId">
                  <SelectTrigger id="companyId" className="w-full h-11">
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
                  className="h-11"
                  required
                />
              </div>
              <Button type="submit" className="w-full" size="touch" disabled={pending}>
                {pending ? (
                  <>
                    <MiniTempleSpinner className="h-4 w-4" />
                    Entrando...
                  </>
                ) : (
                  "Entrar"
                )}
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
                  className="h-11"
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
                  className="h-11"
                  required
                />
              </div>
              <Button type="submit" className="w-full" size="touch" disabled={pending}>
                {pending ? (
                  <>
                    <MiniTempleSpinner className="h-4 w-4" />
                    Entrando...
                  </>
                ) : (
                  "Entrar"
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
  );
}
