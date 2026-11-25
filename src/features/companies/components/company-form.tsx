"use client";

import { Trash2, UserRound } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { MiniTempleSpinner } from "@/components/shared/brand-logos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AdminCompany, AdminConsultant } from "@/features/admin/types";
import { upsertCompany } from "@/features/companies/actions";
import type { FormState } from "@/lib/action-result";
import { CONSULTANT_SEX_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface CoordinatorOption {
  id: string;
  full_name: string;
}

interface CompanyFormProps {
  company?: AdminCompany;
  coordinators: CoordinatorOption[];
  consultants: AdminConsultant[];
  onClose: () => void;
}

export function CompanyForm({
  company,
  coordinators,
  consultants,
  onClose,
}: CompanyFormProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    company?.consultantIds ?? []
  );
  const [state, action, pending] = useActionState(
    upsertCompany,
    {} as FormState
  );
  const prev = useRef(state);

  const selected = selectedIds
    .map((id) => consultants.find((c) => c.id === id))
    .filter((c): c is AdminConsultant => Boolean(c));

  const addConsultant = (id: string) => {
    if (!id) return;
    setSelectedIds((current) =>
      current.includes(id) ? current : [...current, id]
    );
  };

  useEffect(() => {
    if (state === prev.current) return;
    prev.current = state;
    if (state.success) {
      toast.success(state.success);
      onClose();
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state, onClose]);

  return (
    <form action={action} className="space-y-4">
      {company && <input type="hidden" name="id" value={company.id} />}

      <div className="space-y-2">
        <Label htmlFor="name">Nome da Companhia</Label>
        <Input
          id="name"
          name="name"
          defaultValue={company?.name}
          placeholder="Ex.: Companhia 1"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">
          Senha {company ? "(deixe vazio para manter)" : ""}
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="Senha de acesso"
          required={!company}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="consultantPicker">Consultores</Label>
        {selected.map((consultant) => (
          <div
            key={consultant.id}
            className="flex items-center gap-2 rounded-lg border border-border/60 px-2.5 py-1.5"
          >
            <UserRound
              className="h-4 w-4 shrink-0"
              style={{ color: CONSULTANT_SEX_COLORS[consultant.sex] }}
              aria-hidden
            />
            <span className="min-w-0 flex-1 truncate text-sm">
              <span className="font-mono text-xs text-muted-foreground">
                {consultant.code}
              </span>{" "}
              {consultant.fullName}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remover ${consultant.fullName}`}
              title="Remover"
              onClick={() =>
                setSelectedIds((current) =>
                  current.filter((id) => id !== consultant.id)
                )
              }
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <input type="hidden" name="consultantIds" value={consultant.id} />
          </div>
        ))}
        <select
          id="consultantPicker"
          defaultValue=""
          onChange={(event) => {
            addConsultant(event.target.value);
            event.target.value = "";
          }}
          className={cn(
            "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
            selected.length === 0 && "text-muted-foreground"
          )}
        >
          <option value="">Adicionar consultor...</option>
          {consultants.map((consultant) => {
            const assignedElsewhere =
              consultant.companyId && consultant.companyId !== company?.id;
            return (
              <option
                key={consultant.id}
                value={consultant.id}
                disabled={selectedIds.includes(consultant.id)}
              >
                {consultant.code} · {consultant.fullName}
                {assignedElsewhere ? " (outra companhia)" : ""}
              </option>
            );
          })}
        </select>
        <p className="text-xs text-muted-foreground">
          A lista mostra todos os consultores cadastrados. Selecione para
          adicionar à companhia.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="coordM">CA (masculino)</Label>
          <select
            id="coordM"
            name="assistantCoordinatorMaleId"
            defaultValue={company?.assistant_coordinator_male_id ?? ""}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="">— Nenhum —</option>
            {coordinators.map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="coordF">CA (feminino)</Label>
          <select
            id="coordF"
            name="assistantCoordinatorFemaleId"
            defaultValue={company?.assistant_coordinator_female_id ?? ""}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="">— Nenhum —</option>
            {coordinators.map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} className="gap-2">
          {pending && <MiniTempleSpinner className="h-4 w-4" />}
          {company ? "Salvar alterações" : "Criar companhia"}
        </Button>
      </div>
    </form>
  );
}
