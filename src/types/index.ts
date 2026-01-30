export type Mood = 'Fine' | 'Relaxing' | 'Busy' | 'Sad' | 'Angry' | 'Gym' | 'School' | 'Work';

export interface CheckInTime {
  time: string;
  enabled: boolean;
  label: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string | null;
  created_at: string;
}

export interface Family {
  id: string;
  name: string;
  icon: string;
  image_url?: string | null;
  invite_code: string;
  created_by: string;
  created_at: string;
}

export interface FamilyMember {
  id: string;
  family_id: string;
  user_id: string;
  joined_at: string;
}

export interface CheckIn {
  id: string;
  user_id: string;
  family_id: string;
  moods: string[];
  created_at: string;
}

export interface UserSettings {
  user_id: string;
  daily_checkin_time: string;
  checkin_times: CheckInTime[];
  notifications_enabled: boolean;
  updated_at: string;
}

export interface FamilyMemberWithProfile extends FamilyMember {
  profile: Profile;
  latest_checkin?: CheckIn;
}

export interface FamilyJoinRequest {
  id: string;
  family_id: string;
  sender_id: string;
  recipient_email: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  updated_at: string;
}
