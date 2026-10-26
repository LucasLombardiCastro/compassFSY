"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import type { AdminCompany, AdminConsultant } from "@/app/(app)/admin/page";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteCompany } from "@/features/companies/actions";
import { CompanyForm } from "@/features/companies/components/company-form";

interface CompaniesPanelProps {
  companies: AdminCompany[];
  assistantCoordinators: { id: string; full_name: string }[];
  consultants: AdminConsultant[];
}

export function CompaniesPanel({
  companies,
  assistantCoordinators,
  consultants,
}: CompaniesPanelProps) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCompany | undefined>();
  const [pending, startDelete] = useTransition();

  const openCreate = () => {
    setEditing(undefined);
    setOpen(true);
  };

  const openEdit = (company: AdminCompany) => {
    setEditing(company);
    setOpen(true);
  };

  const handleDelete = (id: string) => {
    startDelete(async () => {
      const res = await deleteCompany(id);
      if (res.error) toast.error(res.error);
      else toast.success(res.success);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {companies.length} companhia(s) cadastrada(s)
        </p>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Nova companhia
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {companies.map((company) => (
          <Card key={company.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base">{company.name}</CardTitle>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => openEdit(company)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={pending}
                  onClick={() => handleDelete(company.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {company.consultants.length > 0
                  ? `${company.consultants.length} consultor(es): ${company.consultants.join(", ")}`
                  : "Sem consultores cadastrados"}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar companhia" : "Nova companhia"}
            </DialogTitle>
          </DialogHeader>
          <CompanyForm
            company={editing}
            coordinators={assistantCoordinators}
            consultants={consultants}
            onClose={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
