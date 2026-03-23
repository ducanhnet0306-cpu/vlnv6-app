export type UserRole = 'employer' | 'jobseeker';

export type AuthUser = {
  id?: number | string;
  user_id?: number | string;
  name?: string;
  full_name?: string;
  username?: string;
  email?: string;
  phone?: string;
  role?: UserRole | string;
  [key: string]: unknown;
};
