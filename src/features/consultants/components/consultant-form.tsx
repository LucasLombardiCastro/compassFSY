"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";

import { MiniTempleSpinner } from "@/components/shared/brand-logos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AdminConsultant } from "@/features/admin/types";
import { upsertConsultant } from "@/features/consultants/actions";
import type { FormState } from "@/lib/action-result";
import { CONSULTANT_SEXES } from "@/lib/constants";
import { formatWhatsapp } from "@/lib/utils";

interface ConsultantFormProps {
  consultant?: AdminConsultant;
  companies: { id: string; name: string }[];
  onClose: () => void;
}

export function ConsultantForm({
  consultant,
  companies,
  onClose,
}: ConsultantFormProps) {
  const [state, action, pending] = useActionState(
    upsertConsultant,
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
      {consultant && <input type="hidden" name="id" value={consultant.id} />}

      {consultant && (
        <div className="space-y-2">
          <Label htmlFor="code">Código</Label>
          <Input
            id="code"
            defaultValue={consultant.code}
            readOnly
            className="font-mono font-semibold"
          />
          <p className="text-xs text-muted-foreground">
            O código é gerado automaticamente e não muda ao editar o nome.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="firstName">Nome</Label>
          <Input
            id="firstName"
            name="firstName"
            defaultValue={consultant?.firstName}
            placeholder="Ex.: Ana"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Sobrenome</Label>
          <Input
            id="lastName"
            name="lastName"
            defaultValue={consultant?.lastName}
            placeholder="Ex.: Souza"
            required
          />
        </div>
      </div>

      {!consultant && (
        <p className="text-xs text-muted-foreground">
          O código será gerado automaticamente com as iniciais e um número
          sequencial.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="age">Idade</Label>
          <Input
            id="age"
            name="age"
            type="number"
            inputMode="numeric"
            min={14}
            max={99}
            defaultValue={consultant?.age ?? undefined}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sex">Sexo</Label>
          <select
            id="sex"
            name="sex"
            defaultValue={consultant?.sex ?? "MALE"}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            required
          >
            {CONSULTANT_SEXES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="whatsapp">WhatsApp</Label>
        <Input
          id="whatsapp"
          name="whatsapp"
          type="tel"
          inputMode="tel"
          defaultValue={
            consultant?.whatsapp
              ? formatWhatsapp(consultant.whatsapp)
              : undefined
          }
          placeholder="(11) 99999-9999"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="companyId">Companhia designada</Label>
        <select
          id="companyId"
          name="companyId"
          defaultValue={consultant?.companyId ?? ""}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="">— Nenhuma —</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} className="gap-2">
          {pending && <MiniTempleSpinner className="h-4 w-4" />}
          {consultant ? "Salvar alterações" : "Cadastrar consultor"}
        </Button>
      </div>
    </form>
  );
}
