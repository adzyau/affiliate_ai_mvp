export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      guides: {
        Row: {
          id: string;
          user_id: string;
          topic: string;
          source: 'ebay' | 'aliexpress';
          product_count: number;
          tone: 'formal' | 'friendly' | 'script';
          products: Json | null;
          guide: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          topic: string;
          source: 'ebay' | 'aliexpress';
          product_count: number;
          tone: 'formal' | 'friendly' | 'script';
          products?: Json | null;
          guide?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          topic?: string;
          source?: 'ebay' | 'aliexpress';
          product_count?: number;
          tone?: 'formal' | 'friendly' | 'script';
          products?: Json | null;
          guide?: Json | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'guides_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}
