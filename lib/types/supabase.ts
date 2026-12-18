export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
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
      activities: {
        Row: {
          banner_url: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          end_date: string;
          generation: number | null;
          id: string;
          location: string | null;
          start_date: string;
          target_audience: Database["public"]["Enums"]["activity_target"];
          title: string;
          updated_at: string;
        };
        Insert: {
          banner_url?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          end_date: string;
          generation?: number | null;
          id?: string;
          location?: string | null;
          start_date: string;
          target_audience?: Database["public"]["Enums"]["activity_target"];
          title: string;
          updated_at?: string;
        };
        Update: {
          banner_url?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          end_date?: string;
          generation?: number | null;
          id?: string;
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
        ];
      };
      attendances: {
        Row: {
          activity_id: string | null;
          check_in_at: string | null;
          created_at: string | null;
          id: string;
          notes: string | null;
          profile_id: string | null;
          proof_url: string | null;
          status: Database["public"]["Enums"]["attendance_status"];
          verified_by: string | null;
        };
        Insert: {
          activity_id?: string | null;
          check_in_at?: string | null;
          created_at?: string | null;
          id?: string;
          notes?: string | null;
          profile_id?: string | null;
          proof_url?: string | null;
          status?: Database["public"]["Enums"]["attendance_status"];
          verified_by?: string | null;
        };
        Update: {
          activity_id?: string | null;
          check_in_at?: string | null;
          created_at?: string | null;
          id?: string;
          notes?: string | null;
          profile_id?: string | null;
          proof_url?: string | null;
          status?: Database["public"]["Enums"]["attendance_status"];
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
            foreignKeyName: "attendances_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      caang_groups: {
        Row: {
          created_at: string | null;
          id: string;
          mentor_id: string | null;
          name: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          mentor_id?: string | null;
          name: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          mentor_id?: string | null;
          name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "caang_groups_mentor_id_fkey";
            columns: ["mentor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      divisions: {
        Row: {
          created_at: string | null;
          description: string | null;
          id: string;
          name: string;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          name: string;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          name?: string;
        };
        Relationships: [];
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
            foreignKeyName: "internships_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      legacy_members: {
        Row: {
          created_at: string | null;
          division: string | null;
          full_name: string;
          gender: string | null;
          nim: string;
          profile_id: string | null;
          study_program_id: string | null;
        };
        Insert: {
          created_at?: string | null;
          division?: string | null;
          full_name: string;
          gender?: string | null;
          nim: string;
          profile_id?: string | null;
          study_program_id?: string | null;
        };
        Update: {
          created_at?: string | null;
          division?: string | null;
          full_name?: string;
          gender?: string | null;
          nim?: string;
          profile_id?: string | null;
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
            foreignKeyName: "piket_fines_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "piket_fines_schedule_id_fkey";
            columns: ["schedule_id"];
            isOneToOne: false;
            referencedRelation: "piket_schedules";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "piket_fines_imposed_by_fkey";
            columns: ["imposed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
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
          created_at: string | null;
          day: Database["public"]["Enums"]["piket_day"];
          id: string;
        };
        Insert: {
          created_at?: string | null;
          day: Database["public"]["Enums"]["piket_day"];
          id?: string;
        };
        Update: {
          created_at?: string | null;
          day?: Database["public"]["Enums"]["piket_day"];
          id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          email: string;
          id: string;
          is_on_internship: boolean;
          internship_start_date: string | null;
          internship_end_date: string | null;
          is_onboarded: boolean;
          nim: string | null;
          role: Database["public"]["Enums"]["user_role"];
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email: string;
          id: string;
          is_on_internship?: boolean;
          internship_start_date?: string | null;
          internship_end_date?: string | null;
          is_onboarded?: boolean;
          nim?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          id?: string;
          is_on_internship?: boolean;
          internship_start_date?: string | null;
          internship_end_date?: string | null;
          is_onboarded?: boolean;
          nim?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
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
            foreignKeyName: "registrations_study_program_id_fkey";
            columns: ["study_program_id"];
            isOneToOne: false;
            referencedRelation: "study_programs";
            referencedColumns: ["id"];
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
            foreignKeyName: "task_submissions_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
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
          title: string;
        };
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description: string;
          due_date: string;
          id?: string;
          title: string;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string;
          due_date?: string;
          id?: string;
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
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      check_legacy_member: {
        Args: { input_nim: string };
        Returns: {
          is_legacy: boolean;
          member_data: Json;
        }[];
      };
      get_my_role: {
        Args: never;
        Returns: Database["public"]["Enums"]["user_role"];
      };
      get_piket_roster: {
        Args: { p_academic_period?: string | null };
        Returns: {
          schedule_id: string;
          academic_period: string;
          week_number: number;
          room_target: string;
          member_id: string;
          profile_id: string;
          nim: string | null;
          full_name: string | null;
          role: string | null;
          is_on_internship: boolean;
          internship_start_date: string | null;
          internship_end_date: string | null;
        }[];
      };
      get_piket_person_names: {
        Args: { p_ids: string[] };
        Returns: {
          id: string;
          nim: string | null;
          full_name: string | null;
        }[];
      };
      promote_legacy_member_to_anggota: {
        Args: { input_nim: string; user_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      activity_target: "caang" | "anggota";
      attendance_status: "hadir" | "izin" | "sakit" | "alfa" | "magang";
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
        | "caang";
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
      attendance_status: ["hadir", "izin", "sakit", "alfa", "magang"],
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
      ],
    },
  },
} as const;
