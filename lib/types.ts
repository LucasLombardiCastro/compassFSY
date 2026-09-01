export const ROLE_STAFF = "STAFF" as const;
export const ROLE_ASSISTANT_COORDINATOR = "ASSISTANT_COORDINATOR" as const;
export const ROLE_COMPANY = "COMPANY" as const;

export type ProfileRole = "STAFF" | "ASSISTANT_COORDINATOR";

export type TargetRole = "STAFF" | "ASSISTANT_COORDINATOR" | "COMPANY";

export interface Profile {
  id: string;
  full_name: string;
  role: ProfileRole;
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  password_hash: string;
  scripture: string;
  assistant_coordinator_male_id: string | null;
  assistant_coordinator_female_id: string | null;
  created_at: string;
}

export interface CompanyConsultant {
  id: string;
  company_id: string;
  consultant_name: string;
  created_at: string;
}

export interface FsyEvent {
  id: string;
  title: string;
  start_time: string;
  end_time: string;
  location: string;
  color_code: string;
  target_roles: TargetRole[];
  is_separated: boolean;
  created_at: string;
}

export interface ActivityPlan {
  id: string;
  event_id: string;
  company_id: string | null;
  profile_id: string | null;
  consultant_index: number;
  planning_text: string;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export type SessionUser =
  | { type: "COMPANY"; companyId: string; companyName: string }
  | { type: "PROFILE"; profileId: string; fullName: string; role: ProfileRole };

export const COMPANY_COOKIE = "fsy_company_session";
