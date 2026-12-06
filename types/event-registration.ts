export type ActionResult<T = unknown> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export type PaymentStatus =
  | "unpaid"
  | "pending"
  | "pending_verification"
  | "paid"
  | "rejected"
  | "expired"
  | "failed";

export type PaymentMode = "midtrans" | "manual_bank";

export interface BankAccount {
  bank_name: string;
  account_number: string;
  account_holder: string;
}

export type MemberVerificationStatus = "pending" | "verified" | "mismatch";
export type RoleEvent =
  | "panitia-pendaftaran"
  | "panitia-verifikasi"
  | "panitia-pertandingan";

export interface EventCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  registration_fee: number;
  /** Biaya pendaftaran gelombang 1 (fallback ke registration_fee bila null). */
  registration_fee_batch1: number | null;
  /** Biaya pendaftaran gelombang 2 (fallback ke registration_fee bila null). */
  registration_fee_batch2: number | null;
  max_team_members: number;
  quota: number;
  is_active: boolean;
  whatsapp_group_url: string | null;
  created_at: string;
  updated_at: string;
}

export type RegistrationBatch = "batch1" | "batch2";

export interface EventSettings {
  id: number;
  timeline_release_date: string | null;
  batch1_start: string | null;
  batch1_end: string | null;
  batch2_start: string | null;
  batch2_end: string | null;
  technical_meeting_start: string | null;
  technical_meeting_end: string | null;
  event_start: string | null;
  event_end: string | null;
  payment_mode: PaymentMode;
  bank_name: string | null;
  bank_account_number: string | null;
  bank_account_holder: string | null;
  bank_accounts: BankAccount[] | null;
  created_at: string;
  updated_at: string;
}

export interface EventRulesVersion {
  id: string;
  category_id: string;
  version: string;
  content: string;
  published_at: string;
}

export interface EventRegistration {
  id: string;
  registration_code: string;
  category_id: string;
  team_name: string;
  institution: string;
  origin_city: string | null;
  advisor_name: string | null;
  team_email: string;
  team_whatsapp: string;
  payment_status: PaymentStatus;
  total_amount: number;
  midtrans_order_id: string | null;
  midtrans_snap_token: string | null;
  midtrans_qr_url: string | null;
  midtrans_qr_expiry: string | null;
  midtrans_payment_type: string | null;
  paid_at: string | null;
  manual_payment_proof_url: string | null;
  /** Snapshot rekening bank panitia tujuan transfer (diisi admin). */
  payment_bank_name: string | null;
  payment_bank_account_number: string | null;
  payment_bank_account_holder: string | null;
  rejection_reason: string | null;
  rules_version_id: string | null;
  rules_accepted_at: string | null;
  registration_batch: RegistrationBatch | null;
  access_token: string;
  created_at: string;
  updated_at: string;
  category?: EventCategory;
  members?: EventTeamMember[];
}

export interface EventTeamMember {
  id: string;
  registration_id: string;
  full_name: string;
  photo_url: string;
  identity_card_url?: string | null;
  birth_date?: string | null;
  member_qr_token: string;
  verification_status: MemberVerificationStatus;
  role_in_team: string;
  created_at: string;
}

export type ChangeRequestStatus = "pending" | "approved" | "rejected";

/** Field tim yang dapat diajukan perbaikannya oleh peserta. */
export interface ChangeRequestTeamData {
  team_name: string;
  institution: string;
  origin_city: string;
  advisor_name?: string;
  team_email: string;
  team_whatsapp: string;
}

export interface ChangeRequestMemberData {
  full_name: string;
  photo_url: string;
  identity_card_url?: string;
  birth_date?: string;
  role_in_team: string;
}

/** Payload lengkap permohonan perbaikan data. */
export interface ChangeRequestData {
  team: ChangeRequestTeamData;
  members: ChangeRequestMemberData[];
}

export interface RegistrationChangeRequest {
  id: string;
  registration_id: string;
  requested_data: ChangeRequestData;
  status: ChangeRequestStatus;
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}
