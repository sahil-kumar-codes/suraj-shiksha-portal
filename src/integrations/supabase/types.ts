export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_activity: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          details: NonNullable<Json>
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
        }
        Relationships: []
      }
      coupons: {
        Row: {
          active: boolean
          code: string
          created_at: string
          discount_percent: number
          max_uses: number | null
          used_count: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          discount_percent: number
          max_uses?: number | null
          used_count?: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          discount_percent?: number
          max_uses?: number | null
          used_count?: number
        }
        Relationships: []
      }
      feedback_forms: {
        Row: {
          id: string
          questions: NonNullable<Json>
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          id: string
          questions?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          questions?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      feedback_responses: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          id: string
          is_read: boolean
          question_snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          created_at?: string
          id?: string
          is_read?: boolean
          question_snapshot: NonNullable<Json>
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          id?: string
          is_read?: boolean
          question_snapshot?: NonNullable<Json>
        }
        Relationships: []
      }
      material_requests: {
        Row: {
          category: string
          class_number: number
          created_at: string
          id: string
          is_read: boolean
          mobile: string
          name: string
          stream: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          category: string
          class_number: number
          created_at?: string
          id?: string
          is_read?: boolean
          mobile: string
          name: string
          stream?: string
          subject: string
        }
        Update: {
          category?: string
          class_number?: number
          created_at?: string
          id?: string
          is_read?: boolean
          mobile?: string
          name?: string
          stream?: string
          subject?: string
        }
        Relationships: []
      }
      membership_settings: {
        Row: {
          id: string
          mrp: number
          payee_name: string
          price: number
          updated_at: string
          upi_id: string
        }
        ComputedFields: never
        Insert: {
          id: string
          mrp?: number
          payee_name?: string
          price?: number
          updated_at?: string
          upi_id?: string
        }
        Update: {
          id?: string
          mrp?: number
          payee_name?: string
          price?: number
          updated_at?: string
          upi_id?: string
        }
        Relationships: []
      }
      memberships: {
        Row: {
          amount: number
          class_number: number
          coupon_code: string | null
          created_at: string
          expires_at: string | null
          id: string
          is_read: boolean
          payment_ref: string
          status: string
          stream: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          class_number: number
          coupon_code?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_read?: boolean
          payment_ref: string
          status?: string
          stream?: string
          user_id: string
        }
        Update: {
          amount?: number
          class_number?: number
          coupon_code?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_read?: boolean
          payment_ref?: string
          status?: string
          stream?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          class_number: number | null
          full_name: string | null
          id: string
          mobile: string | null
          stream: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          class_number?: number | null
          full_name?: string | null
          id: string
          mobile?: string | null
          stream?: string
          username?: string | null
        }
        Update: {
          class_number?: number | null
          full_name?: string | null
          id?: string
          mobile?: string | null
          stream?: string
          username?: string | null
        }
        Relationships: []
      }
      study_resources: {
        Row: {
          category: string
          class_number: number
          created_at: string
          id: string
          is_free: boolean
          storage_path: string
          stream: string
          subject: string
          title: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          category: string
          class_number: number
          created_at?: string
          id?: string
          is_free?: boolean
          storage_path: string
          stream?: string
          subject: string
          title: string
          uploaded_by: string
        }
        Update: {
          category?: string
          class_number?: number
          created_at?: string
          id?: string
          is_free?: boolean
          storage_path?: string
          stream?: string
          subject?: string
          title?: string
          uploaded_by?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_class_access:
        | { Args: { _class: number; _user_id: string }; Returns: boolean }
        | {
            Args: { _class: number; _stream: string; _user_id: string }
            Returns: boolean
          }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      list_public_study_catalog: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          class_number: number
          created_at: string
          id: string
          is_free: boolean
          stream: string
          subject: string
          title: string
        }[]
      }
    }
    Enums: {
      app_role: "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin"],
    },
  },
} as const
