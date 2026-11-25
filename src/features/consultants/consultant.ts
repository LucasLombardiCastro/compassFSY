import type { CompanyConsultant, ConsultantSex } from "@/lib/types";

import { buildConsultantCode, splitConsultantName } from "./code";

export interface ConsultantView {
  id: string;
  code: string;
  firstName: string;
  lastName: string;
  fullName: string;
  age: number | null;
  sex: ConsultantSex;
  whatsapp: string;
  companyId: string | null;
}

/**
 * Fallback for legacy rows created before consultants had a `sex` column.
 * New records always store the value chosen in the form.
 */
function inferConsultantSex(name: string): ConsultantSex {
  const { firstName } = splitConsultantName(name);
  return firstName.toLowerCase().endsWith("a") ? "FEMALE" : "MALE";
}

export function toConsultantView(
  row: CompanyConsultant,
  usedCodes: Set<string> = new Set()
): ConsultantView {
  const fallback = splitConsultantName(row.consultant_name);
  const firstName = row.first_name?.trim() || fallback.firstName;
  const lastName = row.last_name?.trim() || fallback.lastName;
  const code =
    row.code?.trim() || buildConsultantCode(firstName, lastName, usedCodes);

  usedCodes.add(code);

  return {
    id: row.id,
    code,
    firstName,
    lastName,
    fullName: row.consultant_name?.trim() || `${firstName} ${lastName}`.trim(),
    age: row.age && row.age > 0 ? row.age : null,
    sex: row.sex ?? inferConsultantSex(row.consultant_name),
    whatsapp: row.whatsapp ?? "",
    companyId: row.company_id,
  };
}
