export type ProfileRole = "DIRECTOR" | "COORDINATOR" | "ASSISTANT_COORDINATOR";

export type TargetRole =
  "CONSULTANTS" | "ASSISTANT_COORDINATOR" | "COORDINATOR" | "DIRECTOR";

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

/** Company fields that are safe to serialize to the browser. */
export interface CompanySummary {
  id: string;
  name: string;
  scripture: string;
  assistant_coordinator_male_id: string | null;
  assistant_coordinator_female_id: string | null;
}

export type ConsultantSex = "MALE" | "FEMALE";

export interface CompanyConsultant {
  id: string;
  company_id: string | null;
  code: string | null;
  first_name: string | null;
  last_name: string | null;
  age: number | null;
  sex: ConsultantSex | null;
  whatsapp: string | null;
  consultant_name: string;
  created_at: string;
}

export interface EventDaySetting {
  date: string;
  dress_code: string;
  updated_at: string;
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
  requires_planning: boolean;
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
  | { type: "PROFILE"; profileId: string; fullName: string; role: ProfileRole }
  | { type: "GUEST" };

export const COMPANY_COOKIE = "fsy_company_session";
export const GUEST_COOKIE = "fsy_guest_session";
