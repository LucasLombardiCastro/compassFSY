"use client";

import {
  MessageCircle,
  Pencil,
  PersonStanding,
  Plus,
  Trash2,
} from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AdminCompany, AdminConsultant } from "@/features/admin/types";
import { deleteConsultant } from "@/features/consultants/actions";
import { ConsultantForm } from "@/features/consultants/components/consultant-form";
import { CONSULTANT_SEX_COLORS } from "@/lib/constants";
import { formatWhatsapp, whatsappHref } from "@/lib/utils";

interface ConsultantsPanelProps {
  consultants: AdminConsultant[];
  companies: AdminCompany[];
}

export function ConsultantsPanel({
  consultants,
  companies,
}: ConsultantsPanelProps) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AdminConsultant | undefined>();
  const [pending, startDelete] = useTransition();

  const companyNames = useMemo(
    () => new Map(companies.map((company) => [company.id, company.name])),
    [companies]
  );

  const openCreate = () => {
    setEditing(undefined);
    setOpen(true);
  };

  const openEdit = (consultant: AdminConsultant) => {
    setEditing(consultant);
    setOpen(true);
  };

  const handleDelete = (id: string) => {
    startDelete(async () => {
      const result = await deleteConsultant(id);
      if (result.error) toast.error(result.error);
      else toast.success(result.success);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {consultants.length} consultor(es) cadastrado(s)
        </p>
        <Button onClick={openCreate} className="gap-2 rounded-full">
          <Plus className="h-4 w-4" />
          Adicionar consultor
        </Button>
      </div>

      {consultants.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhum consultor cadastrado ainda.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="border-y border-border/60 bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="w-14 px-4 py-3 font-semibold">Sexo</th>
                <th className="px-3 py-3 font-semibold">Código</th>
                <th className="px-3 py-3 font-semibold">Nome</th>
                <th className="px-3 py-3 font-semibold">Sobrenome</th>
                <th className="px-3 py-3 font-semibold">Idade</th>
                <th className="px-3 py-3 font-semibold">WhatsApp</th>
                <th className="px-3 py-3 font-semibold">Companhia</th>
                <th className="px-4 py-3 text-right font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {consultants.map((consultant) => {
                const isMale = consultant.sex === "MALE";
                const whatsapp = consultant.whatsapp;
                return (
                  <tr
                    key={consultant.id}
                    className="border-b border-border/50 last:border-0"
                  >
                    <td className="px-4 py-3">
                      <span
                        title={isMale ? "Homem" : "Mulher"}
                        className="inline-flex h-9 w-9 items-center justify-center"
                        style={{
                          color: CONSULTANT_SEX_COLORS[consultant.sex],
                        }}
                      >
                        <PersonStanding className="h-5 w-5" aria-hidden />
                        <span className="sr-only">
                          {isMale ? "Homem" : "Mulher"}
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant="outline" className="font-mono">
                        {consultant.code}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 font-medium">
                      {consultant.firstName}
                    </td>
                    <td className="px-3 py-3 font-medium">
                      {consultant.lastName}
                    </td>
                    <td className="px-3 py-3 tabular-nums">
                      {consultant.age ?? "—"}
                    </td>
                    <td className="px-3 py-3">
                      {whatsapp ? (
                        <a
                          href={whatsappHref(whatsapp)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-medium text-brand-cyanStrong underline-offset-4 hover:underline"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden />
                          {formatWhatsapp(whatsapp)}
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">
                      {consultant.companyId
                        ? (companyNames.get(consultant.companyId) ?? "—")
                        : "Sem companhia"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Editar ${consultant.fullName}`}
                          title="Editar"
                          onClick={() => openEdit(consultant)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Excluir ${consultant.fullName}`}
                          title="Excluir"
                          disabled={pending}
                          onClick={() => handleDelete(consultant.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Dialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if (!value) setEditing(undefined);
        }}
      >
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editing ? "Editar consultor" : "Adicionar consultor"}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Formulário para cadastrar ou editar os dados de um consultor.
            </DialogDescription>
          </DialogHeader>
          <ConsultantForm
            key={editing?.id ?? "new"}
            consultant={editing}
            companies={companies}
            onClose={() => {
              setOpen(false);
              setEditing(undefined);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
