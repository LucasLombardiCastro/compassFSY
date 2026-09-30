"use client";

import { Plus, Trash2 } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import type { AdminCompany } from "@/app/(app)/admin/page";
import { MiniTempleSpinner } from "@/components/shared/brand-logos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { upsertCompany } from "@/features/companies/actions";
import type { FormState } from "@/lib/action-result";

interface CoordinatorOption {
  id: string;
  full_name: string;
}

interface CompanyFormProps {
  company?: AdminCompany;
  coordinators: CoordinatorOption[];
  onClose: () => void;
}

export function CompanyForm({
  company,
  coordinators,
  onClose,
}: CompanyFormProps) {
  const [names, setNames] = useState<string[]>(
    company ? (company.consultants.length ? company.consultants : [""]) : [""]
  );
  const [state, action, pending] = useActionState(
    upsertCompany,
    {} as FormState
  );
  const prev = useRef(state);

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
        <Label>Consultores</Label>
        {names.map((name, i) => (
          <div key={i} className="flex items-center gap-2">
            <Input
              name="consultantNames"
              value={name}
              onChange={(e) =>
                setNames((prev) =>
                  prev.map((n, idx) => (idx === i ? e.target.value : n))
                )
              }
              placeholder={`Consultor(a) ${i + 1}`}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() =>
                setNames((prev) => prev.filter((_, idx) => idx !== i))
              }
              disabled={names.length === 1}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setNames((prev) => [...prev, ""])}
        >
          <Plus className="h-4 w-4" />
          Adicionar consultor
        </Button>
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
