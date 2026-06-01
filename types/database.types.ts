export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string | null;
          avatar_url: string | null;
          motivation: string | null;
          learn_goal_xp_daily: number;
          is_validator: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name?: string | null;
          avatar_url?: string | null;
          motivation?: string | null;
          learn_goal_xp_daily?: number;
          is_validator?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          display_name?: string | null;
          avatar_url?: string | null;
          motivation?: string | null;
          learn_goal_xp_daily?: number;
          is_validator?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      courses: {
        Row: {
          id: string;
          slug: string;
          title: string;
          source_lang: string;
          target_lang: string;
          is_published: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          source_lang?: string;
          target_lang?: string;
          is_published?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          source_lang?: string;
          target_lang?: string;
          is_published?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      units: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          description: string | null;
          sort_order: number;
          is_published: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          title: string;
          description?: string | null;
          sort_order: number;
          is_published?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          title?: string;
          description?: string | null;
          sort_order?: number;
          is_published?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "units_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      lessons: {
        Row: {
          id: string;
          unit_id: string;
          title: string;
          sort_order: number;
          xp_reward: number;
          is_published: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          unit_id: string;
          title: string;
          sort_order: number;
          xp_reward?: number;
          is_published?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          unit_id?: string;
          title?: string;
          sort_order?: number;
          xp_reward?: number;
          is_published?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lessons_unit_id_fkey";
            columns: ["unit_id"];
            isOneToOne: false;
            referencedRelation: "units";
            referencedColumns: ["id"];
          },
        ];
      };
      vocabulary: {
        Row: {
          id: string;
          banjar: string;
          indonesian: string;
          example_banjar: string | null;
          example_indonesian: string | null;
          dialect: Database["public"]["Enums"]["dialect_label"];
          pos: string | null;
          cultural_note: string | null;
          source: Database["public"]["Enums"]["content_source"];
          validation_status: Database["public"]["Enums"]["validation_status"];
          ai_confidence: number | null;
          ai_model: string | null;
          ai_notes: string | null;
          validated_by: string | null;
          validated_at: string | null;
          usage_count: number;
          flag_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          banjar: string;
          indonesian: string;
          example_banjar?: string | null;
          example_indonesian?: string | null;
          dialect?: Database["public"]["Enums"]["dialect_label"];
          pos?: string | null;
          cultural_note?: string | null;
          source?: Database["public"]["Enums"]["content_source"];
          validation_status?: Database["public"]["Enums"]["validation_status"];
          ai_confidence?: number | null;
          ai_model?: string | null;
          ai_notes?: string | null;
          validated_by?: string | null;
          validated_at?: string | null;
          usage_count?: number;
          flag_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          banjar?: string;
          indonesian?: string;
          example_banjar?: string | null;
          example_indonesian?: string | null;
          dialect?: Database["public"]["Enums"]["dialect_label"];
          pos?: string | null;
          cultural_note?: string | null;
          source?: Database["public"]["Enums"]["content_source"];
          validation_status?: Database["public"]["Enums"]["validation_status"];
          ai_confidence?: number | null;
          ai_model?: string | null;
          ai_notes?: string | null;
          validated_by?: string | null;
          validated_at?: string | null;
          usage_count?: number;
          flag_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vocabulary_validated_by_fkey";
            columns: ["validated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_vocabulary: {
        Row: {
          lesson_id: string;
          vocab_id: string;
          sort_order: number;
        };
        Insert: {
          lesson_id: string;
          vocab_id: string;
          sort_order?: number;
        };
        Update: {
          lesson_id?: string;
          vocab_id?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_vocabulary_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lesson_vocabulary_vocab_id_fkey";
            columns: ["vocab_id"];
            isOneToOne: false;
            referencedRelation: "vocabulary";
            referencedColumns: ["id"];
          },
        ];
      };
      questions: {
        Row: {
          id: string;
          lesson_id: string;
          vocab_id: string | null;
          type: Database["public"]["Enums"]["question_type"];
          prompt: string;
          audio_id: string | null;
          correct_answer: string | null;
          sort_order: number;
          source: Database["public"]["Enums"]["content_source"];
          validation_status: Database["public"]["Enums"]["validation_status"];
          ai_confidence: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          lesson_id: string;
          vocab_id?: string | null;
          type: Database["public"]["Enums"]["question_type"];
          prompt: string;
          audio_id?: string | null;
          correct_answer?: string | null;
          sort_order?: number;
          source?: Database["public"]["Enums"]["content_source"];
          validation_status?: Database["public"]["Enums"]["validation_status"];
          ai_confidence?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          lesson_id?: string;
          vocab_id?: string | null;
          type?: Database["public"]["Enums"]["question_type"];
          prompt?: string;
          audio_id?: string | null;
          correct_answer?: string | null;
          sort_order?: number;
          source?: Database["public"]["Enums"]["content_source"];
          validation_status?: Database["public"]["Enums"]["validation_status"];
          ai_confidence?: number | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "questions_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "questions_vocab_id_fkey";
            columns: ["vocab_id"];
            isOneToOne: false;
            referencedRelation: "vocabulary";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fk_questions_audio";
            columns: ["audio_id"];
            isOneToOne: false;
            referencedRelation: "audio_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      answer_options: {
        Row: {
          id: string;
          question_id: string;
          label: string;
          is_correct: boolean;
          sort_order: number;
          vocab_id: string | null;
        };
        Insert: {
          id?: string;
          question_id: string;
          label: string;
          is_correct?: boolean;
          sort_order?: number;
          vocab_id?: string | null;
        };
        Update: {
          id?: string;
          question_id?: string;
          label?: string;
          is_correct?: boolean;
          sort_order?: number;
          vocab_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "answer_options_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "answer_options_vocab_id_fkey";
            columns: ["vocab_id"];
            isOneToOne: false;
            referencedRelation: "vocabulary";
            referencedColumns: ["id"];
          },
        ];
      };
      user_lesson_progress: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string;
          status: string;
          best_accuracy: number | null;
          completed_at: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          lesson_id: string;
          status?: string;
          best_accuracy?: number | null;
          completed_at?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          lesson_id?: string;
          status?: string;
          best_accuracy?: number | null;
          completed_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_lesson_progress_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_lesson_progress_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_question_attempts: {
        Row: {
          id: number;
          user_id: string;
          question_id: string;
          is_correct: boolean;
          answered_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          question_id: string;
          is_correct: boolean;
          answered_at?: string;
        };
        Update: {
          id?: number;
          user_id?: string;
          question_id?: string;
          is_correct?: boolean;
          answered_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_question_attempts_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_question_attempts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_xp: {
        Row: {
          user_id: string;
          total_xp: number;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          total_xp?: number;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          total_xp?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_xp_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      xp_events: {
        Row: {
          id: number;
          user_id: string;
          amount: number;
          reason: string;
          lesson_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          amount: number;
          reason: string;
          lesson_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          user_id?: string;
          amount?: number;
          reason?: string;
          lesson_id?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "xp_events_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "xp_events_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      streaks: {
        Row: {
          user_id: string;
          current_streak: number;
          longest_streak: number;
          last_active_date: string | null;
          streak_freezes: number;
          timezone: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          current_streak?: number;
          longest_streak?: number;
          last_active_date?: string | null;
          streak_freezes?: number;
          timezone?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          current_streak?: number;
          longest_streak?: number;
          last_active_date?: string | null;
          streak_freezes?: number;
          timezone?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "streaks_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      hearts: {
        Row: {
          user_id: string;
          current_hearts: number;
          max_hearts: number;
          last_refill_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          current_hearts?: number;
          max_hearts?: number;
          last_refill_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          current_hearts?: number;
          max_hearts?: number;
          last_refill_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hearts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      achievements: {
        Row: {
          id: string;
          code: string;
          kind: Database["public"]["Enums"]["achievement_kind"];
          title: string;
          description: string | null;
          threshold: number | null;
          icon_key: string | null;
        };
        Insert: {
          id?: string;
          code: string;
          kind: Database["public"]["Enums"]["achievement_kind"];
          title: string;
          description?: string | null;
          threshold?: number | null;
          icon_key?: string | null;
        };
        Update: {
          id?: string;
          code?: string;
          kind?: Database["public"]["Enums"]["achievement_kind"];
          title?: string;
          description?: string | null;
          threshold?: number | null;
          icon_key?: string | null;
        };
        Relationships: [];
      };
      user_achievements: {
        Row: {
          user_id: string;
          achievement_id: string;
          earned_at: string;
        };
        Insert: {
          user_id: string;
          achievement_id: string;
          earned_at?: string;
        };
        Update: {
          user_id?: string;
          achievement_id?: string;
          earned_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey";
            columns: ["achievement_id"];
            isOneToOne: false;
            referencedRelation: "achievements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_achievements_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_vocab_srs: {
        Row: {
          user_id: string;
          vocab_id: string;
          ease_factor: number;
          interval_days: number;
          repetitions: number;
          due_date: string;
          last_reviewed: string | null;
        };
        Insert: {
          user_id: string;
          vocab_id: string;
          ease_factor?: number;
          interval_days?: number;
          repetitions?: number;
          due_date?: string;
          last_reviewed?: string | null;
        };
        Update: {
          user_id?: string;
          vocab_id?: string;
          ease_factor?: number;
          interval_days?: number;
          repetitions?: number;
          due_date?: string;
          last_reviewed?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "user_vocab_srs_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_vocab_srs_vocab_id_fkey";
            columns: ["vocab_id"];
            isOneToOne: false;
            referencedRelation: "vocabulary";
            referencedColumns: ["id"];
          },
        ];
      };
      content_flags: {
        Row: {
          id: number;
          user_id: string | null;
          vocab_id: string | null;
          question_id: string | null;
          reason: string;
          status: Database["public"]["Enums"]["flag_status"];
          created_at: string;
          resolved_by: string | null;
          resolved_at: string | null;
        };
        Insert: {
          id?: number;
          user_id?: string | null;
          vocab_id?: string | null;
          question_id?: string | null;
          reason: string;
          status?: Database["public"]["Enums"]["flag_status"];
          created_at?: string;
          resolved_by?: string | null;
          resolved_at?: string | null;
        };
        Update: {
          id?: number;
          user_id?: string | null;
          vocab_id?: string | null;
          question_id?: string | null;
          reason?: string;
          status?: Database["public"]["Enums"]["flag_status"];
          created_at?: string;
          resolved_by?: string | null;
          resolved_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "content_flags_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "content_flags_resolved_by_fkey";
            columns: ["resolved_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "content_flags_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "content_flags_vocab_id_fkey";
            columns: ["vocab_id"];
            isOneToOne: false;
            referencedRelation: "vocabulary";
            referencedColumns: ["id"];
          },
        ];
      };
      vocab_revisions: {
        Row: {
          id: number;
          vocab_id: string;
          editor_id: string | null;
          banjar: string | null;
          indonesian: string | null;
          example_banjar: string | null;
          dialect: Database["public"]["Enums"]["dialect_label"] | null;
          note: string | null;
          is_applied: boolean;
          created_at: string;
        };
        Insert: {
          id?: number;
          vocab_id: string;
          editor_id?: string | null;
          banjar?: string | null;
          indonesian?: string | null;
          example_banjar?: string | null;
          dialect?: Database["public"]["Enums"]["dialect_label"] | null;
          note?: string | null;
          is_applied?: boolean;
          created_at?: string;
        };
        Update: {
          id?: number;
          vocab_id?: string;
          editor_id?: string | null;
          banjar?: string | null;
          indonesian?: string | null;
          example_banjar?: string | null;
          dialect?: Database["public"]["Enums"]["dialect_label"] | null;
          note?: string | null;
          is_applied?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vocab_revisions_editor_id_fkey";
            columns: ["editor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "vocab_revisions_vocab_id_fkey";
            columns: ["vocab_id"];
            isOneToOne: false;
            referencedRelation: "vocabulary";
            referencedColumns: ["id"];
          },
        ];
      };
      audio_assets: {
        Row: {
          id: string;
          vocab_id: string | null;
          question_id: string | null;
          storage_path: string;
          source: Database["public"]["Enums"]["audio_source"];
          ai_model: string | null;
          voice_id: string | null;
          duration_ms: number | null;
          validation_status: Database["public"]["Enums"]["validation_status"];
          validated_by: string | null;
          validated_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          vocab_id?: string | null;
          question_id?: string | null;
          storage_path: string;
          source?: Database["public"]["Enums"]["audio_source"];
          ai_model?: string | null;
          voice_id?: string | null;
          duration_ms?: number | null;
          validation_status?: Database["public"]["Enums"]["validation_status"];
          validated_by?: string | null;
          validated_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          vocab_id?: string | null;
          question_id?: string | null;
          storage_path?: string;
          source?: Database["public"]["Enums"]["audio_source"];
          ai_model?: string | null;
          voice_id?: string | null;
          duration_ms?: number | null;
          validation_status?: Database["public"]["Enums"]["validation_status"];
          validated_by?: string | null;
          validated_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "audio_assets_vocab_id_fkey";
            columns: ["vocab_id"];
            isOneToOne: false;
            referencedRelation: "vocabulary";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "audio_assets_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "audio_assets_validated_by_fkey";
            columns: ["validated_by"];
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
      [_ in never]: never;
    };
    Enums: {
      validation_status: "ai_generated" | "flagged" | "human_validated" | "rejected";
      dialect_label: "hulu" | "kuala" | "unknown";
      question_type:
        | "multiple_choice"
        | "match_pairs"
        | "arrange_words"
        | "listen_choose"
        | "fill_blank";
      content_source: "ai_gemini" | "human" | "community";
      flag_status: "open" | "reviewing" | "resolved" | "dismissed";
      achievement_kind: "streak" | "xp" | "theme_complete" | "lessons_count" | "perfect_lesson";
      audio_source: "ai_tts" | "human_recording";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type PublicSchema = Database[Extract<keyof Database, "public">];

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    ? (PublicSchema["Tables"] & PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  PublicTableNameOrOptions extends keyof PublicSchema["Tables"] | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  PublicTableNameOrOptions extends keyof PublicSchema["Tables"] | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  PublicEnumNameOrOptions extends keyof PublicSchema["Enums"] | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never;
