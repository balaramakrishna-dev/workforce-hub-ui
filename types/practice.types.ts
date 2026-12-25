export interface UserInfo {
  id: string;
  display_name: string;
  email?: string;
  job_title?: string;
  avatar_url?: string | null;
}

export interface PracticeHeadInfo {
  id: string;
  email: string;
  display_name: string;
  job_title?: string;
}

export interface Practice {
  id: string;
  name: string;
  code: string;
  description?: string;
  color: string;
  practice_head_id: string | null;
  practice_head: PracticeHeadInfo | null;
  head_assigned_by: string | null;
  head_assigner: UserInfo | null;
  practice_users?: UserInfo[];
  is_active: boolean;
  created_by: string;
  creator: UserInfo;
}

export interface CreatePracticePayload {
  name: string;
  code: string;
  description?: string;
  color: string;
  practice_head_email: string;
  practice_users?: string[];
}

export interface UpdatePracticePayload {
  name: string;
  code: string;
  description?: string;
  color: string;
  is_active: boolean;
  practice_users?: string[];
}

export interface CreatePracticeFormData {
  name: string;
  code: string;
  description: string;
  color: string;
  practiceHeadEmail: string;
}

export interface CreatePracticeFormErrors {
  name?: string;
  code?: string;
  description?: string;
  color?: string;
  practiceHeadEmail?: string;
}
