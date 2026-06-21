export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      families: {
        Row: {
          id: string;
          family_name: string;
          admin_user_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          family_name: string;
          admin_user_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          family_name?: string;
          admin_user_id?: string | null;
          created_at?: string;
        };
      };
      family_members: {
        Row: {
          id: string;
          family_id: string;
          user_id: string | null;
          first_name_ar: string;
          first_name_en: string;
          gender: "male" | "female";
          birth_date: string | null;
          height_cm: number | null;
          avatar_url: string | null;
          role: "admin" | "member";
          created_at: string;
        };
        Insert: {
          id?: string;
          family_id: string;
          user_id?: string | null;
          first_name_ar: string;
          first_name_en: string;
          gender: "male" | "female";
          birth_date?: string | null;
          height_cm?: number | null;
          avatar_url?: string | null;
          role?: "admin" | "member";
          created_at?: string;
        };
        Update: {
          id?: string;
          family_id?: string;
          user_id?: string | null;
          first_name_ar?: string;
          first_name_en?: string;
          gender?: "male" | "female";
          birth_date?: string | null;
          height_cm?: number | null;
          avatar_url?: string | null;
          role?: "admin" | "member";
          created_at?: string;
        };
      };
      inbody_reports: {
        Row: {
          id: string;
          member_id: string;
          test_date: string;
          inbody_score: number | null;
          weight: number | null;
          total_body_water: number | null;
          protein: number | null;
          minerals: number | null;
          body_fat_mass: number | null;
          skeletal_muscle_mass: number | null;
          percent_body_fat: number | null;
          bmi: number | null;
          waist_hip_ratio: number | null;
          visceral_fat_level: number | null;
          basal_metabolic_rate: number | null;
          target_weight: number | null;
          weight_control: number | null;
          fat_control: number | null;
          muscle_control: number | null;
          segmental_data_json: Json | null;
          raw_import_text: string | null;
          import_source: "manual" | "ocr" | "smart_paste";
          confidence_score: number | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          member_id: string;
          test_date: string;
          inbody_score?: number | null;
          weight?: number | null;
          total_body_water?: number | null;
          protein?: number | null;
          minerals?: number | null;
          body_fat_mass?: number | null;
          skeletal_muscle_mass?: number | null;
          percent_body_fat?: number | null;
          bmi?: number | null;
          waist_hip_ratio?: number | null;
          visceral_fat_level?: number | null;
          basal_metabolic_rate?: number | null;
          target_weight?: number | null;
          weight_control?: number | null;
          fat_control?: number | null;
          muscle_control?: number | null;
          segmental_data_json?: Json | null;
          raw_import_text?: string | null;
          import_source?: "manual" | "ocr" | "smart_paste";
          confidence_score?: number | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["inbody_reports"]["Insert"]>;
      };
      notifications: {
        Row: {
          id: string;
          member_id: string;
          type: "fat_increase" | "muscle_decrease" | "visceral_risk" | "overdue_test" | "goal_achieved" | "general";
          title_ar: string;
          title_en: string;
          message_ar: string;
          message_en: string;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          member_id: string;
          type: "fat_increase" | "muscle_decrease" | "visceral_risk" | "overdue_test" | "goal_achieved" | "general";
          title_ar: string;
          title_en: string;
          message_ar: string;
          message_en: string;
          is_read?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
      };
      goals: {
        Row: {
          id: string;
          member_id: string;
          target_weight: number | null;
          target_pbf: number | null;
          target_smm: number | null;
          target_date: string | null;
          is_completed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          member_id: string;
          target_weight?: number | null;
          target_pbf?: number | null;
          target_smm?: number | null;
          target_date?: string | null;
          is_completed?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["goals"]["Insert"]>;
      };
    };
    Functions: {
      is_family_admin: { Args: { fam_id: string }; Returns: boolean };
      get_my_member_ids: { Args: Record<never, never>; Returns: string[] };
    };
  };
}
