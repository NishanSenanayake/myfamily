import { CheckInTime } from './index';

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          avatar_url?: string | null;
          created_at?: string;
        };
      };
      families: {
        Row: {
          id: string;
          name: string;
          icon: string;
          invite_code: string;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          icon?: string;
          invite_code: string;
          created_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          icon?: string;
          invite_code?: string;
          created_by?: string;
          created_at?: string;
        };
      };
      family_members: {
        Row: {
          id: string;
          family_id: string;
          user_id: string;
          joined_at: string;
        };
        Insert: {
          id?: string;
          family_id: string;
          user_id: string;
          joined_at?: string;
        };
        Update: {
          id?: string;
          family_id?: string;
          user_id?: string;
          joined_at?: string;
        };
      };
      check_ins: {
        Row: {
          id: string;
          user_id: string;
          family_id: string;
          moods: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          family_id: string;
          moods: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          family_id?: string;
          moods?: string[];
          created_at?: string;
        };
      };
      user_settings: {
        Row: {
          user_id: string;
          daily_checkin_time: string;
          checkin_times: CheckInTime[];
          notifications_enabled: boolean;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          daily_checkin_time?: string;
          checkin_times?: CheckInTime[];
          notifications_enabled?: boolean;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          daily_checkin_time?: string;
          checkin_times?: CheckInTime[];
          notifications_enabled?: boolean;
          updated_at?: string;
        };
      };
      custom_avatars: {
        Row: {
          id: string;
          user_id: string;
          face_shape: string;
          skin_tone: string;
          eyes: string;
          eye_color: string;
          mouth: string;
          hair: string;
          hair_color: string;
          accessory: string;
          clothing_color: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          face_shape?: string;
          skin_tone?: string;
          eyes?: string;
          eye_color?: string;
          mouth?: string;
          hair?: string;
          hair_color?: string;
          accessory?: string;
          clothing_color?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          face_shape?: string;
          skin_tone?: string;
          eyes?: string;
          eye_color?: string;
          mouth?: string;
          hair?: string;
          hair_color?: string;
          accessory?: string;
          clothing_color?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
};
