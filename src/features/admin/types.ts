import type { ConsultantSex } from "@/lib/types";

// Admin panel view models, shared by the admin UI (companies, consultants,
// events, leaders). Kept in the admin feature so feature components do not
// import from `app/` (which would break the acyclic import layering).

export interface AdminCompany {
  id: string;
  name: string;
  assistant_coordinator_male_id: string | null;
  assistant_coordinator_female_id: string | null;
  consultants: string[];
  consultantIds: string[];
}

export interface AdminConsultant {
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

export interface AdminEvent {
  id: string;
  title: string;
  start_time: string;
  end_time: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  color_code: string;
  target_roles: string[];
  is_separated: boolean;
  requires_planning: boolean;
}

export interface AdminCoordinator {
  id: string;
  full_name: string;
  role: string;
}
