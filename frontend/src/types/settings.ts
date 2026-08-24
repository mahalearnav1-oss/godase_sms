export interface SystemSettings {
  systemName: string;
  academicYear: string;
  schemaVersion: string;
}

export interface AdminProfile {
  id: number;
  username: string;
  email: string;
  role: string;
  created_at: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateSystemSettingsInput {
  systemName?: string;
  academicYear?: string;
}
