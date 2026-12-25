export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.2";
  };
  public: {
    Tables: {
      audit_entries: {
        Row: {
          avatar_emoji: string;
          base_score: number;
          confession: string;
          created_at: string;
          display_name: string;
          id: string;
          room_code: string;
          snitch_count: number;
          verdict_key: string;
          verdict_title: string;
          vouch_count: number;
          worst_offense: string;
        };
        Insert: {
          avatar_emoji?: string;
          base_score: number;
          confession?: string;
          created_at?: string;
          display_name: string;
          id?: string;
          room_code?: string;
          snitch_count?: number;
          verdict_key: string;
          verdict_title: string;
          vouch_count?: number;
          worst_offense?: string;
        };
        Update: {
          avatar_emoji?: string;
          base_score?: number;
          confession?: string;
          created_at?: string;
          display_name?: string;
          id?: string;
          room_code?: string;
          snitch_count?: number;
          verdict_key?: string;
          verdict_title?: string;
          vouch_count?: number;
          worst_offense?: string;
        };
        Relationships: [];
      };
      audit_votes: {
        Row: {
          created_at: string;
          entry_id: string;
          id: string;
          updated_at: string;
          vote_type: string;
          voter_token: string;
        };
        Insert: {
          created_at?: string;
          entry_id: string;
          id?: string;
          updated_at?: string;
          vote_type: string;
          voter_token: string;
        };
        Update: {
          created_at?: string;
          entry_id?: string;
          id?: string;
          updated_at?: string;
          vote_type?: string;
          voter_token?: string;
        };
        Relationships: [
          {
            foreignKeyName: "audit_votes_entry_id_fkey";
            columns: ["entry_id"];
            isOneToOne: false;
            referencedRelation: "audit_entries";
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
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type AuditEntryRow =
  Database["public"]["Tables"]["audit_entries"]["Row"];
export type AuditVoteRow = Database["public"]["Tables"]["audit_votes"]["Row"];
