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
          role: 'student' | 'instructor'
          full_name: string | null
          email: string
          phone: string | null
          city: string | null
          state: string | null
          created_at: string
          avatar_url: string | null
        }
        Insert: {
          id: string
          role: 'student' | 'instructor'
          full_name?: string | null
          email: string
          phone?: string | null
          city?: string | null
          state?: string | null
          created_at?: string
          avatar_url?: string | null
        }
        Update: {
          id?: string
          role?: 'student' | 'instructor'
          full_name?: string | null
          email?: string
          phone?: string | null
          city?: string | null
          state?: string | null
          created_at?: string
          avatar_url?: string | null
        }
      }
      instructors: {
        Row: {
          id: string
          bio: string | null
          hourly_rate: number | null
          service_area: string | null
          status: 'pending' | 'active' | 'rejected'
          car_model: string | null
          has_car: boolean
          created_at: string
        }
        Insert: {
          id: string
          bio?: string | null
          hourly_rate?: number | null
          service_area?: string | null
          status?: 'pending' | 'active' | 'rejected'
          car_model?: string | null
          has_car?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          bio?: string | null
          hourly_rate?: number | null
          service_area?: string | null
          status?: 'pending' | 'active' | 'rejected'
          car_model?: string | null
          has_car?: boolean
          created_at?: string
        }
      }
      instructor_documents: {
        Row: {
          id: string
          instructor_id: string
          document_type: 'cnh' | 'crlv' | 'insurance'
          file_url: string
          uploaded_at: string
          status: 'pending' | 'verified' | 'rejected'
        }
        Insert: {
          id?: string
          instructor_id: string
          document_type: 'cnh' | 'crlv' | 'insurance'
          file_url: string
          uploaded_at?: string
          status?: 'pending' | 'verified' | 'rejected'
        }
        Update: {
          id?: string
          instructor_id?: string
          document_type?: 'cnh' | 'crlv' | 'insurance'
          file_url?: string
          uploaded_at?: string
          status?: 'pending' | 'verified' | 'rejected'
        }
      }
    }
  }
}
