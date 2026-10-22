// Tipos do banco. Escritos à mão para espelhar supabase/migrations.
// Se preferir gerar: `supabase gen types typescript --linked` e mantenha os aliases do fim do arquivo.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type PageType = "article" | "summary" | "note";
export type PageStatus = "draft" | "published";
export type RoadmapStatus = "studying" | "done" | "next";
export type RoadmapSubtopic = { title: string; done: boolean };

export type Database = {
  __InternalSupabase: { PostgrestVersion: "13" };
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          greeting: string;
          title: string;
          headline: string;
          bio: string;
          about: string;
          location: string | null;
          avatar_url: string | null;
          about_photo_url: string | null;
          socials: Json;
          featured: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          greeting?: string;
          title?: string;
          headline?: string;
          bio?: string;
          about?: string;
          location?: string | null;
          avatar_url?: string | null;
          about_photo_url?: string | null;
          socials?: Json;
          featured?: Json | null;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      pages: {
        Row: {
          id: string;
          owner_id: string;
          parent_id: string | null;
          position: number;
          title: string;
          icon: string | null;
          cover_url: string | null;
          content: Json;
          plain_text: string;
          type: PageType;
          status: PageStatus;
          slug: string | null;
          subtitle: string | null;
          published_at: string | null;
          reading_minutes: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string;
          parent_id?: string | null;
          position?: number;
          title?: string;
          icon?: string | null;
          cover_url?: string | null;
          content?: Json;
          plain_text?: string;
          type?: PageType;
          status?: PageStatus;
          slug?: string | null;
          subtitle?: string | null;
          published_at?: string | null;
          reading_minutes?: number;
        };
        Update: Partial<Database["public"]["Tables"]["pages"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "pages_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "pages";
            referencedColumns: ["id"];
          },
        ];
      };
      page_versions: {
        Row: { id: string; page_id: string; title: string; content: Json; created_at: string };
        Insert: { id?: string; page_id: string; title?: string; content: Json };
        Update: Partial<Database["public"]["Tables"]["page_versions"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "page_versions_page_id_fkey";
            columns: ["page_id"];
            isOneToOne: false;
            referencedRelation: "pages";
            referencedColumns: ["id"];
          },
        ];
      };
      tags: {
        Row: { id: string; name: string; slug: string; created_at: string };
        Insert: { id?: string; name: string; slug: string };
        Update: Partial<Database["public"]["Tables"]["tags"]["Insert"]>;
        Relationships: [];
      };
      page_tags: {
        Row: { page_id: string; tag_id: string };
        Insert: { page_id: string; tag_id: string };
        Update: Partial<Database["public"]["Tables"]["page_tags"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "page_tags_page_id_fkey";
            columns: ["page_id"];
            isOneToOne: false;
            referencedRelation: "pages";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "page_tags_tag_id_fkey";
            columns: ["tag_id"];
            isOneToOne: false;
            referencedRelation: "tags";
            referencedColumns: ["id"];
          },
        ];
      };
      experiences: {
        Row: {
          id: string;
          company: string;
          role: string;
          location: string | null;
          company_url: string | null;
          logo_url: string | null;
          brand_color: string | null;
          start_date: string;
          end_date: string | null;
          description: string | null;
          achievements: string[];
          photos: string[];
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          company: string;
          role: string;
          location?: string | null;
          company_url?: string | null;
          logo_url?: string | null;
          brand_color?: string | null;
          start_date: string;
          end_date?: string | null;
          description?: string | null;
          achievements?: string[];
          photos?: string[];
          position?: number;
        };
        Update: Partial<Database["public"]["Tables"]["experiences"]["Insert"]>;
        Relationships: [];
      };
      roadmap_items: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          category: string | null;
          emoji: string | null;
          status: RoadmapStatus;
          position: number;
          subtopics: RoadmapSubtopic[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          category?: string | null;
          emoji?: string | null;
          status?: RoadmapStatus;
          position?: number;
          subtopics?: RoadmapSubtopic[];
        };
        Update: Partial<Database["public"]["Tables"]["roadmap_items"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_owner: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: {
      page_type: PageType;
      page_status: PageStatus;
      roadmap_status: RoadmapStatus;
    };
    CompositeTypes: { [_ in never]: never };
  };
};

type Tables = Database["public"]["Tables"];
export type Profile = Tables["profiles"]["Row"];
export type Page = Tables["pages"]["Row"];
export type PageVersion = Tables["page_versions"]["Row"];
export type Tag = Tables["tags"]["Row"];
export type Experience = Tables["experiences"]["Row"];
export type RoadmapItem = Tables["roadmap_items"]["Row"];
