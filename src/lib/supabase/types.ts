// Auto-generated TypeScript types mirroring the Supabase database schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          agency_name: string | null
          phone_number: string | null
          areas_of_operation: string[]
          is_verified: boolean
          is_admin: boolean
          created_at: string
        }
        Insert: {
          id: string
          full_name: string
          agency_name?: string | null
          phone_number?: string | null
          areas_of_operation?: string[]
          is_verified?: boolean
          is_admin?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          agency_name?: string | null
          phone_number?: string | null
          areas_of_operation?: string[]
          is_verified?: boolean
          is_admin?: boolean
          created_at?: string
        }
      }
      listings: {
        Row: {
          id: string
          agent_id: string
          property_type: string
          purpose: string
          location: string
          price: number
          size: string
          description: string | null
          images: string[]
          is_closed: boolean
          created_at: string
        }
        Insert: {
          id?: string
          agent_id: string
          property_type: string
          purpose: string
          location: string
          price: number
          size: string
          description?: string | null
          images?: string[]
          is_closed?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          agent_id?: string
          property_type?: string
          purpose?: string
          location?: string
          price?: number
          size?: string
          description?: string | null
          images?: string[]
          is_closed?: boolean
          created_at?: string
        }
      }
      buyer_requests: {
        Row: {
          id: string
          agent_id: string
          property_type: string
          budget_max: number
          location_preference: string
          size_preference: string | null
          urgency: string
          notes: string | null
          is_closed: boolean
          created_at: string
        }
        Insert: {
          id?: string
          agent_id: string
          property_type: string
          budget_max: number
          location_preference: string
          size_preference?: string | null
          urgency?: string
          notes?: string | null
          is_closed?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          agent_id?: string
          property_type?: string
          budget_max?: number
          location_preference?: string
          size_preference?: string | null
          urgency?: string
          notes?: string | null
          is_closed?: boolean
          created_at?: string
        }
      }
      connections: {
        Row: {
          id: string
          sender_id: string
          receiver_id: string
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          sender_id: string
          receiver_id: string
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          sender_id?: string
          receiver_id?: string
          status?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
  }
}

// Convenience type aliases
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Listing = Database['public']['Tables']['listings']['Row']
export type BuyerRequest = Database['public']['Tables']['buyer_requests']['Row']
export type Connection = Database['public']['Tables']['connections']['Row']

// Extended types with joined profile data
export type ListingWithAgent = Listing & {
  profiles: Pick<Profile, 'full_name' | 'agency_name' | 'phone_number' | 'is_verified'>
}

export type BuyerRequestWithAgent = BuyerRequest & {
  profiles: Pick<Profile, 'full_name' | 'agency_name' | 'phone_number' | 'is_verified'>
}
