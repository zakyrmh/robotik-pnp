export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      achievements: {
        Row: {
          created_at: string;
          description: string | null;
          division_id: string | null;
          id: string;
          level: string;
          title: string;
          year: number;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          division_id?: string | null;
          id?: string;
          level: string;
          title: string;
          year: number;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          division_id?: string | null;
          id?: string;
          level?: string;
          title?: string;
          year?: number;
        };
        Relationships: [
          {
            foreignKeyName: "achievements_division_id_fkey";
            columns: ["division_id"];
            isOneToOne: false;
            referencedRelation: "divisions";
            referencedColumns: ["id"];
          },
        ];
      };
      activities: {
        Row: {
          banner_url: string | null;
          checkin_close_at: string | null;
          checkin_open_at: string | null;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          description: string | null;
          end_date: string;
          generation: number | null;
          id: string;
          late_tolerance_minutes: number;
          location: string | null;
          start_date: string;
          target_audience: Database["public"]["Enums"]["activity_target"];
          title: string;
          updated_at: string;
        };
        Insert: {
          banner_url?: string | null;
          checkin_close_at?: string | null;
          checkin_open_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          description?: string | null;
          end_date: string;
          generation?: number | null;
          id?: string;
          late_tolerance_minutes?: number;
          location?: string | null;
          start_date: string;
          target_audience?: Database["public"]["Enums"]["activity_target"];
          title: string;
          updated_at?: string;
        };
        Update: {
          banner_url?: string | null;
          checkin_close_at?: string | null;
          checkin_open_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          description?: string | null;
          end_date?: string;
          generation?: number | null;
          id?: string;
          late_tolerance_minutes?: number;
          location?: string | null;
          start_date?: string;
          target_audience?: Database["public"]["Enums"]["activity_target"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "activities_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "activities_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      articles: {
        Row: {
          author_id: string;
          category: string;
          content: string;
          cover_image_url: string | null;
          created_at: string;
          deleted_at: string | null;
          excerpt: string | null;
          id: string;
          is_published: boolean;
          published_at: string | null;
          slug: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          author_id: string;
          category: string;
          content: string;
          cover_image_url?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          excerpt?: string | null;
          id?: string;
          is_published?: boolean;
          published_at?: string | null;
          slug: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          author_id?: string;
          category?: string;
          content?: string;
          cover_image_url?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          excerpt?: string | null;
          id?: string;
          is_published?: boolean;
          published_at?: string | null;
          slug?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "articles_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "articles_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      attendances: {
        Row: {
          activity_id: string | null;
          approval_status: string | null;
          check_in_at: string | null;
          created_at: string | null;
          id: string;
          notes: string | null;
          points_awarded: number;
          profile_id: string | null;
          proof_url: string | null;
          rejection_reason: string | null;
          status: Database["public"]["Enums"]["attendance_status"];
          verified_at: string | null;
          verified_by: string | null;
        };
        Insert: {
          activity_id?: string | null;
          approval_status?: string | null;
          check_in_at?: string | null;
          created_at?: string | null;
          id?: string;
          notes?: string | null;
          points_awarded?: number;
          profile_id?: string | null;
          proof_url?: string | null;
          rejection_reason?: string | null;
          status?: Database["public"]["Enums"]["attendance_status"];
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          activity_id?: string | null;
          approval_status?: string | null;
          check_in_at?: string | null;
          created_at?: string | null;
          id?: string;
          notes?: string | null;
          points_awarded?: number;
          profile_id?: string | null;
          proof_url?: string | null;
          rejection_reason?: string | null;
          status?: Database["public"]["Enums"]["attendance_status"];
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "attendances_activity_id_fkey";
            columns: ["activity_id"];
            isOneToOne: false;
            referencedRelation: "activities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attendances_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attendances_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "attendances_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attendances_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      caang_groups: {
        Row: {
          created_at: string | null;
          id: string;
          mentor_id: string | null;
          name: string;
          parent_id: string | null;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          mentor_id?: string | null;
          name: string;
          parent_id?: string | null;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          mentor_id?: string | null;
          name?: string;
          parent_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "caang_groups_mentor_id_fkey";
            columns: ["mentor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "caang_groups_mentor_id_fkey";
            columns: ["mentor_id"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "caang_groups_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "caang_groups";
            referencedColumns: ["id"];
          },
        ];
      };
      contact_messages: {
        Row: {
          category: string;
          created_at: string;
          email: string;
          full_name: string;
          id: string;
          message: string;
          organization: string | null;
          status: string;
          updated_at: string;
        };
        Insert: {
          category: string;
          created_at?: string;
          email: string;
          full_name: string;
          id?: string;
          message: string;
          organization?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          email?: string;
          full_name?: string;
          id?: string;
          message?: string;
          organization?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      departments: {
        Row: {
          category: string;
          created_at: string;
          id: string;
          name: string;
          sort_order: number | null;
        };
        Insert: {
          category?: string;
          created_at?: string;
          id?: string;
          name: string;
          sort_order?: number | null;
        };
        Update: {
          category?: string;
          created_at?: string;
          id?: string;
          name?: string;
          sort_order?: number | null;
        };
        Relationships: [];
      };
      discipline_point_logs: {
        Row: {
          category: string;
          created_at: string;
          created_by: string | null;
          description: string;
          id: string;
          points: number;
          profile_id: string;
        };
        Insert: {
          category: string;
          created_at?: string;
          created_by?: string | null;
          description: string;
          id?: string;
          points: number;
          profile_id: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          created_by?: string | null;
          description?: string;
          id?: string;
          points?: number;
          profile_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "discipline_point_logs_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "discipline_point_logs_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "discipline_point_logs_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "discipline_point_logs_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      divisions: {
        Row: {
          accent_color: string | null;
          badge_color: string | null;
          badge_label: string | null;
          created_at: string | null;
          description: string | null;
          id: string;
          is_active: boolean;
          name: string;
          short_description: string;
          slug: string;
          sort_order: number | null;
          tags: Json;
        };
        Insert: {
          accent_color?: string | null;
          badge_color?: string | null;
          badge_label?: string | null;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          short_description: string;
          slug: string;
          sort_order?: number | null;
          tags?: Json;
        };
        Update: {
          accent_color?: string | null;
          badge_color?: string | null;
          badge_label?: string | null;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          short_description?: string;
          slug?: string;
          sort_order?: number | null;
          tags?: Json;
        };
        Relationships: [];
      };
      event_categories: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          is_active: boolean;
          max_team_members: number;
          name: string;
          quota: number;
          registration_fee: number;
          registration_fee_batch1: number | null;
          registration_fee_batch2: number | null;
          slug: string;
          updated_at: string;
          whatsapp_group_url: string | null;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          max_team_members?: number;
          name: string;
          quota?: number;
          registration_fee?: number;
          registration_fee_batch1?: number | null;
          registration_fee_batch2?: number | null;
          slug: string;
          updated_at?: string;
          whatsapp_group_url?: string | null;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          max_team_members?: number;
          name?: string;
          quota?: number;
          registration_fee?: number;
          registration_fee_batch1?: number | null;
          registration_fee_batch2?: number | null;
          slug?: string;
          updated_at?: string;
          whatsapp_group_url?: string | null;
        };
        Relationships: [];
      };
      event_member_checkins: {
        Row: {
          badge_handed_at: string | null;
          badge_handed_by: string | null;
          badge_handoff_type: string | null;
          badge_recipient_name: string | null;
          badge_recipient_role: string | null;
          checked_in_at: string | null;
          checked_in_by: string | null;
          created_at: string;
          member_id: string;
          registration_id: string;
          updated_at: string;
          version: number;
        };
        Insert: {
          badge_handed_at?: string | null;
          badge_handed_by?: string | null;
          badge_handoff_type?: string | null;
          badge_recipient_name?: string | null;
          badge_recipient_role?: string | null;
          checked_in_at?: string | null;
          checked_in_by?: string | null;
          created_at?: string;
          member_id: string;
          registration_id: string;
          updated_at?: string;
          version?: number;
        };
        Update: {
          badge_handed_at?: string | null;
          badge_handed_by?: string | null;
          badge_handoff_type?: string | null;
          badge_recipient_name?: string | null;
          badge_recipient_role?: string | null;
          checked_in_at?: string | null;
          checked_in_by?: string | null;
          created_at?: string;
          member_id?: string;
          registration_id?: string;
          updated_at?: string;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "event_member_checkins_badge_handed_by_fkey";
            columns: ["badge_handed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_member_checkins_badge_handed_by_fkey";
            columns: ["badge_handed_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "event_member_checkins_checked_in_by_fkey";
            columns: ["checked_in_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_member_checkins_checked_in_by_fkey";
            columns: ["checked_in_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "event_member_checkins_member_registration_fkey";
            columns: ["member_id", "registration_id"];
            isOneToOne: true;
            referencedRelation: "event_team_members";
            referencedColumns: ["id", "registration_id"];
          },
        ];
      };
      event_member_verifications: {
        Row: {
          id: string;
          member_id: string;
          notes: string | null;
          result: string;
          scanned_at: string;
          verified_by: string;
        };
        Insert: {
          id?: string;
          member_id: string;
          notes?: string | null;
          result: string;
          scanned_at?: string;
          verified_by: string;
        };
        Update: {
          id?: string;
          member_id?: string;
          notes?: string | null;
          result?: string;
          scanned_at?: string;
          verified_by?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_member_verifications_member_id_fkey";
            columns: ["member_id"];
            isOneToOne: false;
            referencedRelation: "event_team_members";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_member_verifications_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_member_verifications_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      event_registration_change_requests: {
        Row: {
          created_at: string;
          id: string;
          registration_id: string;
          requested_data: Json;
          review_note: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          registration_id: string;
          requested_data: Json;
          review_note?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          registration_id?: string;
          requested_data?: Json;
          review_note?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_registration_change_requests_registration_id_fkey";
            columns: ["registration_id"];
            isOneToOne: false;
            referencedRelation: "event_registrations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_registration_change_requests_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_registration_change_requests_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      event_registrations: {
        Row: {
          access_token: string;
          advisor_badge_handed_at: string | null;
          advisor_badge_handed_by: string | null;
          advisor_badge_handoff_type: string | null;
          advisor_badge_recipient_name: string | null;
          advisor_badge_recipient_role: string | null;
          advisor_badge_version: number;
          advisor_name: string | null;
          category_id: string;
          checkin_started_at: string | null;
          created_at: string;
          id: string;
          institution: string;
          manual_payment_proof_url: string | null;
          midtrans_order_id: string | null;
          midtrans_payment_type: string | null;
          midtrans_qr_expiry: string | null;
          midtrans_qr_url: string | null;
          midtrans_snap_token: string | null;
          origin_city: string | null;
          paid_at: string | null;
          payment_bank_account_holder: string | null;
          payment_bank_account_number: string | null;
          payment_bank_name: string | null;
          payment_status: string;
          registration_batch: string | null;
          registration_code: string;
          rejection_reason: string | null;
          rules_accepted_at: string | null;
          rules_version_id: string | null;
          team_email: string;
          team_name: string;
          team_whatsapp: string;
          total_amount: number;
          updated_at: string;
        };
        Insert: {
          access_token?: string;
          advisor_badge_handed_at?: string | null;
          advisor_badge_handed_by?: string | null;
          advisor_badge_handoff_type?: string | null;
          advisor_badge_recipient_name?: string | null;
          advisor_badge_recipient_role?: string | null;
          advisor_badge_version?: number;
          advisor_name?: string | null;
          category_id: string;
          checkin_started_at?: string | null;
          created_at?: string;
          id?: string;
          institution: string;
          manual_payment_proof_url?: string | null;
          midtrans_order_id?: string | null;
          midtrans_payment_type?: string | null;
          midtrans_qr_expiry?: string | null;
          midtrans_qr_url?: string | null;
          midtrans_snap_token?: string | null;
          origin_city?: string | null;
          paid_at?: string | null;
          payment_bank_account_holder?: string | null;
          payment_bank_account_number?: string | null;
          payment_bank_name?: string | null;
          payment_status?: string;
          registration_batch?: string | null;
          registration_code: string;
          rejection_reason?: string | null;
          rules_accepted_at?: string | null;
          rules_version_id?: string | null;
          team_email: string;
          team_name: string;
          team_whatsapp: string;
          total_amount: number;
          updated_at?: string;
        };
        Update: {
          access_token?: string;
          advisor_badge_handed_at?: string | null;
          advisor_badge_handed_by?: string | null;
          advisor_badge_handoff_type?: string | null;
          advisor_badge_recipient_name?: string | null;
          advisor_badge_recipient_role?: string | null;
          advisor_badge_version?: number;
          advisor_name?: string | null;
          category_id?: string;
          checkin_started_at?: string | null;
          created_at?: string;
          id?: string;
          institution?: string;
          manual_payment_proof_url?: string | null;
          midtrans_order_id?: string | null;
          midtrans_payment_type?: string | null;
          midtrans_qr_expiry?: string | null;
          midtrans_qr_url?: string | null;
          midtrans_snap_token?: string | null;
          origin_city?: string | null;
          paid_at?: string | null;
          payment_bank_account_holder?: string | null;
          payment_bank_account_number?: string | null;
          payment_bank_name?: string | null;
          payment_status?: string;
          registration_batch?: string | null;
          registration_code?: string;
          rejection_reason?: string | null;
          rules_accepted_at?: string | null;
          rules_version_id?: string | null;
          team_email?: string;
          team_name?: string;
          team_whatsapp?: string;
          total_amount?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_registrations_advisor_badge_handed_by_fkey";
            columns: ["advisor_badge_handed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_registrations_advisor_badge_handed_by_fkey";
            columns: ["advisor_badge_handed_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "event_registrations_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "event_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_registrations_rules_version_id_fkey";
            columns: ["rules_version_id"];
            isOneToOne: false;
            referencedRelation: "event_rules_versions";
            referencedColumns: ["id"];
          },
        ];
      };
      event_rules_versions: {
        Row: {
          category_id: string | null;
          content: string;
          id: string;
          published_at: string;
          version: string;
        };
        Insert: {
          category_id?: string | null;
          content: string;
          id?: string;
          published_at?: string;
          version: string;
        };
        Update: {
          category_id?: string | null;
          content?: string;
          id?: string;
          published_at?: string;
          version?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_rules_versions_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "event_categories";
            referencedColumns: ["id"];
          },
        ];
      };
      event_settings: {
        Row: {
          bank_account_holder: string | null;
          bank_account_number: string | null;
          bank_accounts: Json | null;
          bank_name: string | null;
          batch1_end: string | null;
          batch1_start: string | null;
          batch2_end: string | null;
          batch2_start: string | null;
          created_at: string;
          event_end: string | null;
          event_start: string | null;
          id: number;
          payment_mode: string;
          technical_meeting_end: string | null;
          technical_meeting_start: string | null;
          timeline_release_date: string | null;
          updated_at: string;
        };
        Insert: {
          bank_account_holder?: string | null;
          bank_account_number?: string | null;
          bank_accounts?: Json | null;
          bank_name?: string | null;
          batch1_end?: string | null;
          batch1_start?: string | null;
          batch2_end?: string | null;
          batch2_start?: string | null;
          created_at?: string;
          event_end?: string | null;
          event_start?: string | null;
          id?: number;
          payment_mode?: string;
          technical_meeting_end?: string | null;
          technical_meeting_start?: string | null;
          timeline_release_date?: string | null;
          updated_at?: string;
        };
        Update: {
          bank_account_holder?: string | null;
          bank_account_number?: string | null;
          bank_accounts?: Json | null;
          bank_name?: string | null;
          batch1_end?: string | null;
          batch1_start?: string | null;
          batch2_end?: string | null;
          batch2_start?: string | null;
          created_at?: string;
          event_end?: string | null;
          event_start?: string | null;
          id?: number;
          payment_mode?: string;
          technical_meeting_end?: string | null;
          technical_meeting_start?: string | null;
          timeline_release_date?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      event_team_members: {
        Row: {
          birth_date: string | null;
          created_at: string;
          full_name: string;
          id: string;
          identity_card_url: string | null;
          member_qr_token: string;
          photo_url: string;
          registration_id: string;
          role_in_team: string | null;
          verification_status: string;
        };
        Insert: {
          birth_date?: string | null;
          created_at?: string;
          full_name: string;
          id?: string;
          identity_card_url?: string | null;
          member_qr_token?: string;
          photo_url: string;
          registration_id: string;
          role_in_team?: string | null;
          verification_status?: string;
        };
        Update: {
          birth_date?: string | null;
          created_at?: string;
          full_name?: string;
          id?: string;
          identity_card_url?: string | null;
          member_qr_token?: string;
          photo_url?: string;
          registration_id?: string;
          role_in_team?: string | null;
          verification_status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_team_members_registration_id_fkey";
            columns: ["registration_id"];
            isOneToOne: false;
            referencedRelation: "event_registrations";
            referencedColumns: ["id"];
          },
        ];
      };
      event_violations: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          issued_by: string;
          registration_id: string;
          status: string;
          violation_type: string;
          warning_number: number;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          issued_by: string;
          registration_id: string;
          status?: string;
          violation_type: string;
          warning_number: number;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          issued_by?: string;
          registration_id?: string;
          status?: string;
          violation_type?: string;
          warning_number?: number;
        };
        Relationships: [
          {
            foreignKeyName: "event_violations_issued_by_fkey";
            columns: ["issued_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_violations_issued_by_fkey";
            columns: ["issued_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "event_violations_registration_id_fkey";
            columns: ["registration_id"];
            isOneToOne: false;
            referencedRelation: "event_registrations";
            referencedColumns: ["id"];
          },
        ];
      };
      group_members: {
        Row: {
          group_id: string | null;
          id: string;
          joined_at: string | null;
          profile_id: string | null;
        };
        Insert: {
          group_id?: string | null;
          id?: string;
          joined_at?: string | null;
          profile_id?: string | null;
        };
        Update: {
          group_id?: string | null;
          id?: string;
          joined_at?: string | null;
          profile_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "caang_groups";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "group_members_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "group_members_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      in_app_notifications: {
        Row: {
          created_at: string;
          id: string;
          is_read: boolean;
          message: string;
          recipient_id: string;
          reference_id: string | null;
          reference_type: string | null;
          title: string;
          type: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_read?: boolean;
          message: string;
          recipient_id: string;
          reference_id?: string | null;
          reference_type?: string | null;
          title: string;
          type?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_read?: boolean;
          message?: string;
          recipient_id?: string;
          reference_id?: string | null;
          reference_type?: string | null;
          title?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "in_app_notifications_recipient_id_fkey";
            columns: ["recipient_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "in_app_notifications_recipient_id_fkey";
            columns: ["recipient_id"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      internships: {
        Row: {
          created_at: string | null;
          division_id: string | null;
          id: string;
          mentor_id: string | null;
          profile_id: string | null;
          task_description: string | null;
        };
        Insert: {
          created_at?: string | null;
          division_id?: string | null;
          id?: string;
          mentor_id?: string | null;
          profile_id?: string | null;
          task_description?: string | null;
        };
        Update: {
          created_at?: string | null;
          division_id?: string | null;
          id?: string;
          mentor_id?: string | null;
          profile_id?: string | null;
          task_description?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "internships_division_id_fkey";
            columns: ["division_id"];
            isOneToOne: false;
            referencedRelation: "divisions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "internships_mentor_id_fkey";
            columns: ["mentor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "internships_mentor_id_fkey";
            columns: ["mentor_id"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "internships_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "internships_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      legacy_members: {
        Row: {
          avatar_url: string | null;
          created_at: string | null;
          full_name: string;
          gender: string | null;
          nim: string;
          profile_id: string | null;
          slug: string | null;
          study_program_id: string | null;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string | null;
          full_name: string;
          gender?: string | null;
          nim: string;
          profile_id?: string | null;
          slug?: string | null;
          study_program_id?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string | null;
          full_name?: string;
          gender?: string | null;
          nim?: string;
          profile_id?: string | null;
          slug?: string | null;
          study_program_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "legacy_members_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "legacy_members_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "legacy_members_study_program_id_fkey";
            columns: ["study_program_id"];
            isOneToOne: false;
            referencedRelation: "study_programs";
            referencedColumns: ["id"];
          },
        ];
      };
      majors: {
        Row: {
          created_at: string | null;
          id: string;
          name: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          name: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      membership_periods: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          period_name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          period_name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          period_name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      or_settings: {
        Row: {
          biaya_pendaftaran: number;
          created_at: string | null;
          id: string;
          kontak_panitia: Json;
          link_komunitas: Json;
          periode_recruitment: string;
          rekening_penerima: Json;
          status_pendaftaran: boolean;
          tanggal_mulai: string | null;
          tanggal_selesai: string | null;
          timeline: Json;
          updated_at: string | null;
        };
        Insert: {
          biaya_pendaftaran?: number;
          created_at?: string | null;
          id?: string;
          kontak_panitia?: Json;
          link_komunitas?: Json;
          periode_recruitment?: string;
          rekening_penerima?: Json;
          status_pendaftaran?: boolean;
          tanggal_mulai?: string | null;
          tanggal_selesai?: string | null;
          timeline?: Json;
          updated_at?: string | null;
        };
        Update: {
          biaya_pendaftaran?: number;
          created_at?: string | null;
          id?: string;
          kontak_panitia?: Json;
          link_komunitas?: Json;
          periode_recruitment?: string;
          rekening_penerima?: Json;
          status_pendaftaran?: boolean;
          tanggal_mulai?: string | null;
          tanggal_selesai?: string | null;
          timeline?: Json;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      organizational_histories: {
        Row: {
          created_at: string;
          department_id: string;
          division_id: string | null;
          id: string;
          nim_member: string;
          period_id: string;
          role_name: string;
          sort_order: number | null;
          sub_section: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          department_id: string;
          division_id?: string | null;
          id?: string;
          nim_member: string;
          period_id: string;
          role_name?: string;
          sort_order?: number | null;
          sub_section?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          department_id?: string;
          division_id?: string | null;
          id?: string;
          nim_member?: string;
          period_id?: string;
          role_name?: string;
          sort_order?: number | null;
          sub_section?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "org_histories_department_fkey";
            columns: ["department_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "org_histories_division_id_fkey";
            columns: ["division_id"];
            isOneToOne: false;
            referencedRelation: "divisions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "org_histories_member_fkey";
            columns: ["nim_member"];
            isOneToOne: false;
            referencedRelation: "legacy_members";
            referencedColumns: ["nim"];
          },
          {
            foreignKeyName: "org_histories_period_fkey";
            columns: ["period_id"];
            isOneToOne: false;
            referencedRelation: "membership_periods";
            referencedColumns: ["id"];
          },
        ];
      };
      piket_fines: {
        Row: {
          amount: number;
          created_at: string;
          id: string;
          imposed_by: string | null;
          notes: string | null;
          paid_at: string | null;
          profile_id: string;
          schedule_id: string;
          status: string;
        };
        Insert: {
          amount?: number;
          created_at?: string;
          id?: string;
          imposed_by?: string | null;
          notes?: string | null;
          paid_at?: string | null;
          profile_id: string;
          schedule_id: string;
          status?: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          id?: string;
          imposed_by?: string | null;
          notes?: string | null;
          paid_at?: string | null;
          profile_id?: string;
          schedule_id?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "piket_fines_imposed_by_fkey";
            columns: ["imposed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "piket_fines_imposed_by_fkey";
            columns: ["imposed_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "piket_fines_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "piket_fines_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "piket_fines_schedule_id_fkey";
            columns: ["schedule_id"];
            isOneToOne: false;
            referencedRelation: "piket_schedules";
            referencedColumns: ["id"];
          },
        ];
      };
      piket_logs: {
        Row: {
          created_at: string | null;
          duty_date: string;
          finalized_at: string | null;
          id: string;
          is_final: boolean;
          is_verified: boolean | null;
          notes: string;
          photo_hash_after: string | null;
          photo_hash_before: string | null;
          photo_taken_at_after: string | null;
          photo_taken_at_before: string | null;
          proof_image_before_url: string | null;
          proof_image_url: string;
          rejection_reason: string | null;
          reported_by: string | null;
          schedule_id: string | null;
          verified_at: string | null;
          verified_by: string | null;
        };
        Insert: {
          created_at?: string | null;
          duty_date?: string;
          finalized_at?: string | null;
          id?: string;
          is_final?: boolean;
          is_verified?: boolean | null;
          notes: string;
          photo_hash_after?: string | null;
          photo_hash_before?: string | null;
          photo_taken_at_after?: string | null;
          photo_taken_at_before?: string | null;
          proof_image_before_url?: string | null;
          proof_image_url: string;
          rejection_reason?: string | null;
          reported_by?: string | null;
          schedule_id?: string | null;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          duty_date?: string;
          finalized_at?: string | null;
          id?: string;
          is_final?: boolean;
          is_verified?: boolean | null;
          notes?: string;
          photo_hash_after?: string | null;
          photo_hash_before?: string | null;
          photo_taken_at_after?: string | null;
          photo_taken_at_before?: string | null;
          proof_image_before_url?: string | null;
          proof_image_url?: string;
          rejection_reason?: string | null;
          reported_by?: string | null;
          schedule_id?: string | null;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "piket_logs_reported_by_fkey";
            columns: ["reported_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "piket_logs_reported_by_fkey";
            columns: ["reported_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "piket_logs_schedule_id_fkey";
            columns: ["schedule_id"];
            isOneToOne: false;
            referencedRelation: "piket_schedules";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "piket_logs_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "piket_logs_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      piket_members: {
        Row: {
          id: string;
          profile_id: string | null;
          schedule_id: string | null;
        };
        Insert: {
          id?: string;
          profile_id?: string | null;
          schedule_id?: string | null;
        };
        Update: {
          id?: string;
          profile_id?: string | null;
          schedule_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "piket_members_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "piket_members_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "piket_members_schedule_id_fkey";
            columns: ["schedule_id"];
            isOneToOne: false;
            referencedRelation: "piket_schedules";
            referencedColumns: ["id"];
          },
        ];
      };
      piket_schedules: {
        Row: {
          academic_period: string;
          created_at: string | null;
          day: Database["public"]["Enums"]["piket_day"] | null;
          id: string;
          room_target: string;
          week_number: number;
        };
        Insert: {
          academic_period?: string;
          created_at?: string | null;
          day?: Database["public"]["Enums"]["piket_day"] | null;
          id?: string;
          room_target?: string;
          week_number?: number;
        };
        Update: {
          academic_period?: string;
          created_at?: string | null;
          day?: Database["public"]["Enums"]["piket_day"] | null;
          id?: string;
          room_target?: string;
          week_number?: number;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          delete_reason: string | null;
          deleted_at: string | null;
          email: string;
          full_name: string | null;
          id: string;
          internship_end_date: string | null;
          internship_start_date: string | null;
          is_on_internship: boolean;
          is_onboarded: boolean;
          nim: string | null;
          role: Database["public"]["Enums"]["user_role"];
          role_event: string | null;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          delete_reason?: string | null;
          deleted_at?: string | null;
          email: string;
          full_name?: string | null;
          id: string;
          internship_end_date?: string | null;
          internship_start_date?: string | null;
          is_on_internship?: boolean;
          is_onboarded?: boolean;
          nim?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          role_event?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          delete_reason?: string | null;
          deleted_at?: string | null;
          email?: string;
          full_name?: string | null;
          id?: string;
          internship_end_date?: string | null;
          internship_start_date?: string | null;
          is_on_internship?: boolean;
          is_onboarded?: boolean;
          nim?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          role_event?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      registrations: {
        Row: {
          achievements: string | null;
          generation: number | null;
          created_at: string | null;
          current_class: string | null;
          delete_reason: string | null;
          deleted_at: string | null;
          dob: string;
          domicile_address: string;
          entry_year: number;
          full_name: string;
          gender: Database["public"]["Enums"]["gender_type"];
          high_school: string | null;
          id: string;
          ktm_url: string | null;
          motivation: string | null;
          nickname: string;
          org_experience: string | null;
          origin_address: string;
          payment_method: string | null;
          payment_proof_url: string | null;
          phone_number: string;
          photo_url: string | null;
          pob: string;
          profile_id: string;
          proof_follow_mrc: string | null;
          proof_follow_robotik: string | null;
          proof_sub_yt: string | null;
          revision_notes: string | null;
          status: Database["public"]["Enums"]["reg_status"] | null;
          study_program_id: string | null;
          updated_at: string | null;
        };
        Insert: {
          achievements?: string | null;
          generation?: number | null;
          created_at?: string | null;
          current_class?: string | null;
          delete_reason?: string | null;
          deleted_at?: string | null;
          dob: string;
          domicile_address: string;
          entry_year: number;
          full_name: string;
          gender: Database["public"]["Enums"]["gender_type"];
          high_school?: string | null;
          id?: string;
          ktm_url?: string | null;
          motivation?: string | null;
          nickname: string;
          org_experience?: string | null;
          origin_address: string;
          payment_method?: string | null;
          payment_proof_url?: string | null;
          phone_number: string;
          photo_url?: string | null;
          pob: string;
          profile_id: string;
          proof_follow_mrc?: string | null;
          proof_follow_robotik?: string | null;
          proof_sub_yt?: string | null;
          revision_notes?: string | null;
          status?: Database["public"]["Enums"]["reg_status"] | null;
          study_program_id?: string | null;
          updated_at?: string | null;
        };
        Update: {
          achievements?: string | null;
          generation?: number | null;
          created_at?: string | null;
          current_class?: string | null;
          delete_reason?: string | null;
          deleted_at?: string | null;
          dob?: string;
          domicile_address?: string;
          entry_year?: number;
          full_name?: string;
          gender?: Database["public"]["Enums"]["gender_type"];
          high_school?: string | null;
          id?: string;
          ktm_url?: string | null;
          motivation?: string | null;
          nickname?: string;
          org_experience?: string | null;
          origin_address?: string;
          payment_method?: string | null;
          payment_proof_url?: string | null;
          phone_number?: string;
          photo_url?: string | null;
          pob?: string;
          profile_id?: string;
          proof_follow_mrc?: string | null;
          proof_follow_robotik?: string | null;
          proof_sub_yt?: string | null;
          revision_notes?: string | null;
          status?: Database["public"]["Enums"]["reg_status"] | null;
          study_program_id?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "registrations_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "registrations_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "registrations_study_program_id_fkey";
            columns: ["study_program_id"];
            isOneToOne: false;
            referencedRelation: "study_programs";
            referencedColumns: ["id"];
          },
        ];
      };
      review_registrations: {
        Row: {
          amount: number;
          category: string;
          created_at: string | null;
          email: string;
          id: string;
          leader_name: string;
          status: string;
          team_name: string;
          whatsapp: string;
        };
        Insert: {
          amount: number;
          category: string;
          created_at?: string | null;
          email: string;
          id?: string;
          leader_name: string;
          status?: string;
          team_name: string;
          whatsapp: string;
        };
        Update: {
          amount?: number;
          category?: string;
          created_at?: string | null;
          email?: string;
          id?: string;
          leader_name?: string;
          status?: string;
          team_name?: string;
          whatsapp?: string;
        };
        Relationships: [];
      };
      review_transactions: {
        Row: {
          created_at: string | null;
          gross_amount: number;
          id: string;
          order_id: string;
          payment_type: string | null;
          raw_response: Json | null;
          registration_id: string | null;
          snap_token: string | null;
          transaction_status: string;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          gross_amount: number;
          id?: string;
          order_id: string;
          payment_type?: string | null;
          raw_response?: Json | null;
          registration_id?: string | null;
          snap_token?: string | null;
          transaction_status?: string;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          gross_amount?: number;
          id?: string;
          order_id?: string;
          payment_type?: string | null;
          raw_response?: Json | null;
          registration_id?: string | null;
          snap_token?: string | null;
          transaction_status?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "review_transactions_registration_id_fkey";
            columns: ["registration_id"];
            isOneToOne: false;
            referencedRelation: "review_registrations";
            referencedColumns: ["id"];
          },
        ];
      };
      sanctions: {
        Row: {
          id: string;
          issued_at: string;
          issued_by: string | null;
          notes: string | null;
          points_at_issuance: number;
          profile_id: string;
          sp_level: number;
          status: string;
        };
        Insert: {
          id?: string;
          issued_at?: string;
          issued_by?: string | null;
          notes?: string | null;
          points_at_issuance: number;
          profile_id: string;
          sp_level: number;
          status?: string;
        };
        Update: {
          id?: string;
          issued_at?: string;
          issued_by?: string | null;
          notes?: string | null;
          points_at_issuance?: number;
          profile_id?: string;
          sp_level?: number;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sanctions_issued_by_fkey";
            columns: ["issued_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sanctions_issued_by_fkey";
            columns: ["issued_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "sanctions_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sanctions_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      study_programs: {
        Row: {
          created_at: string | null;
          degree: string;
          id: string;
          major_id: string;
          name: string;
        };
        Insert: {
          created_at?: string | null;
          degree: string;
          id?: string;
          major_id: string;
          name: string;
        };
        Update: {
          created_at?: string | null;
          degree?: string;
          id?: string;
          major_id?: string;
          name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "study_programs_major_id_fkey";
            columns: ["major_id"];
            isOneToOne: false;
            referencedRelation: "majors";
            referencedColumns: ["id"];
          },
        ];
      };
      system_audit_logs: {
        Row: {
          action_type: string;
          actor_id: string | null;
          created_at: string;
          details: string | null;
          id: string;
          ip_address: string | null;
          new_value: Json | null;
          old_value: Json | null;
          target_user_id: string | null;
        };
        Insert: {
          action_type: string;
          actor_id?: string | null;
          created_at?: string;
          details?: string | null;
          id?: string;
          ip_address?: string | null;
          new_value?: Json | null;
          old_value?: Json | null;
          target_user_id?: string | null;
        };
        Update: {
          action_type?: string;
          actor_id?: string | null;
          created_at?: string;
          details?: string | null;
          id?: string;
          ip_address?: string | null;
          new_value?: Json | null;
          old_value?: Json | null;
          target_user_id?: string | null;
        };
        Relationships: [];
      };
      task_submissions: {
        Row: {
          created_at: string | null;
          feedback: string | null;
          grade: number | null;
          graded_by: string | null;
          id: string;
          notes: string | null;
          profile_id: string | null;
          status: Database["public"]["Enums"]["task_status"] | null;
          submission_url: string | null;
          task_id: string | null;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          feedback?: string | null;
          grade?: number | null;
          graded_by?: string | null;
          id?: string;
          notes?: string | null;
          profile_id?: string | null;
          status?: Database["public"]["Enums"]["task_status"] | null;
          submission_url?: string | null;
          task_id?: string | null;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          feedback?: string | null;
          grade?: number | null;
          graded_by?: string | null;
          id?: string;
          notes?: string | null;
          profile_id?: string | null;
          status?: Database["public"]["Enums"]["task_status"] | null;
          submission_url?: string | null;
          task_id?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "task_submissions_graded_by_fkey";
            columns: ["graded_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "task_submissions_graded_by_fkey";
            columns: ["graded_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "task_submissions_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "task_submissions_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
          {
            foreignKeyName: "task_submissions_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
      tasks: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string;
          due_date: string;
          id: string;
          submission_required: boolean;
          published: boolean;
          title: string;
        };
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description: string;
          due_date: string;
          id?: string;
          submission_required?: boolean;
          published?: boolean;
          title: string;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string;
          due_date?: string;
          id?: string;
          submission_required?: boolean;
          published?: boolean;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tasks_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "v_user_discipline_summary";
            referencedColumns: ["profile_id"];
          },
        ];
      };
    };
    Views: {
      v_user_discipline_summary: {
        Row: {
          full_name: string | null;
          net_points: number | null;
          nim: string | null;
          profile_id: string | null;
          total_attendance_points: number | null;
          total_goro_points: number | null;
          total_legacy_points: number | null;
          total_log_points: number | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      apply_registration_change_request: {
        Args: { p_request_id: string; p_reviewer_id: string };
        Returns: string;
      };
      check_legacy_member: {
        Args: { input_nim: string };
        Returns: {
          is_legacy: boolean;
          member_data: Json;
        }[];
      };
      correct_event_checkin: {
        Args: {
          p_expected_version?: number;
          p_field: string;
          p_member_id?: string;
          p_reason: string;
          p_registration_id: string;
          p_target: string;
        };
        Returns: Json;
      };
      get_event_finance_summary_by_bank: {
        Args: never;
        Returns: {
          account_holder: string;
          account_number: string;
          bank_name: string;
          is_unassigned: boolean;
          total_amount: number;
          transaction_count: number;
        }[];
      };
      get_my_role: {
        Args: never;
        Returns: Database["public"]["Enums"]["user_role"];
      };
      get_next_unique_slug: {
        Args: { v_current_nim: string; v_name: string };
        Returns: string;
      };
      get_piket_history_logs: {
        Args: { p_academic_period?: string };
        Returns: {
          academic_period: string;
          created_at: string;
          duty_date: string;
          id: string;
          is_final: boolean;
          is_verified: boolean;
          notes: string;
          proof_image_before_url: string;
          proof_image_url: string;
          rejection_reason: string;
          reported_by: string;
          reporter_name: string;
          reporter_nim: string;
          room_target: string;
          schedule_id: string;
          verified_at: string;
          verified_by: string;
          verifier_name: string;
          week_number: number;
        }[];
      };
      get_piket_member_history: {
        Args: { p_profile_id: string };
        Returns: {
          academic_period: string;
          created_at: string;
          duty_date: string;
          id: string;
          is_final: boolean;
          is_verified: boolean;
          notes: string;
          proof_image_before_url: string;
          proof_image_url: string;
          rejection_reason: string;
          room_target: string;
          schedule_id: string;
          verified_by: string;
          verifier_name: string;
          week_number: number;
        }[];
      };
      get_piket_person_names: {
        Args: { p_ids: string[] };
        Returns: {
          full_name: string;
          id: string;
          nim: string;
        }[];
      };
      get_piket_roster: {
        Args: { p_academic_period?: string };
        Returns: {
          academic_period: string;
          full_name: string;
          internship_end_date: string;
          internship_start_date: string;
          is_on_internship: boolean;
          member_id: string;
          nim: string;
          profile_id: string;
          role: string;
          room_target: string;
          schedule_id: string;
          week_number: number;
        }[];
      };
      get_unrecorded_activity_members: {
        Args: { p_activity_id: string };
        Returns: {
          profile_id: string;
        }[];
      };
      promote_legacy_member_to_anggota: {
        Args: { input_nim: string; user_id: string };
        Returns: boolean;
      };
      record_event_advisor_badge: {
        Args: {
          p_expected_version: number;
          p_proxy_member_id: string;
          p_recipient_role: string;
          p_registration_id: string;
        };
        Returns: Json;
      };
      record_event_member_checkins: {
        Args: {
          p_action: string;
          p_expected_versions: Json;
          p_member_ids: string[];
          p_proxy_member_id?: string;
          p_proxy_role?: string;
          p_registration_id: string;
        };
        Returns: Json;
      };
      register_team: {
        Args: {
          p_advisor_name: string;
          p_category_id: string;
          p_institution: string;
          p_members: Json;
          p_origin_city: string;
          p_registration_code: string;
          p_rules_version_id: string;
          p_team_email: string;
          p_team_name: string;
          p_team_whatsapp: string;
          p_total_amount: number;
        };
        Returns: string;
      };
      reserve_slot_for_payment: {
        Args: { p_access_token: string; p_proof_url: string };
        Returns: string;
      };
      search_event_checkins: {
        Args: {
          p_attendance?: string;
          p_badge?: string;
          p_category_id?: string;
          p_limit?: number;
          p_offset?: number;
          p_query?: string;
        };
        Returns: {
          badge_count: number;
          category_id: string;
          category_name: string;
          institution: string;
          member_count: number;
          payment_status: string;
          present_count: number;
          registration_code: string;
          registration_id: string;
          team_name: string;
          total_count: number;
        }[];
      };
      slugify: { Args: { v_text: string }; Returns: string };
      update_caang_registration_status: {
        Args: {
          p_profile_id: string;
          p_revision_notes?: string;
          p_status: Database["public"]["Enums"]["reg_status"];
        };
        Returns: Json;
      };
      verify_payment_with_quota: {
        Args: { p_registration_id: string };
        Returns: undefined;
      };
    };
    Enums: {
      activity_target: "caang" | "anggota";
      attendance_status:
        | "hadir"
        | "izin"
        | "sakit"
        | "alfa"
        | "telat"
        | "magang";
      gender_type: "L" | "P";
      piket_day:
        | "Senin"
        | "Selasa"
        | "Rabu"
        | "Kamis"
        | "Jumat"
        | "Sabtu"
        | "Minggu";
      reg_status: "process" | "pending" | "verified" | "rejected" | "revision";
      task_status: "belum_selesai" | "diperiksa" | "selesai" | "revisi";
      user_role:
        | "super-admin"
        | "admin-or"
        | "admin-komdis"
        | "anggota"
        | "caang"
        | "admin-kestari"
        | "admin-divisi"
        | "alumni";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      activity_target: ["caang", "anggota"],
      attendance_status: ["hadir", "izin", "sakit", "alfa", "telat", "magang"],
      gender_type: ["L", "P"],
      piket_day: [
        "Senin",
        "Selasa",
        "Rabu",
        "Kamis",
        "Jumat",
        "Sabtu",
        "Minggu",
      ],
      reg_status: ["process", "pending", "verified", "rejected", "revision"],
      task_status: ["belum_selesai", "diperiksa", "selesai", "revisi"],
      user_role: [
        "super-admin",
        "admin-or",
        "admin-komdis",
        "anggota",
        "caang",
        "admin-kestari",
        "admin-divisi",
        "alumni",
      ],
    },
  },
} as const;
