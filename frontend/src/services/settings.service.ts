import api from './api';
import {
  SystemSettings,
  AdminProfile,
  ChangePasswordInput,
  UpdateSystemSettingsInput,
} from '../types/settings';

export const settingsService = {
  getSystemSettings: async (): Promise<SystemSettings> => {
    const res = await api.get('/settings/system');
    return res.data.data;
  },

  updateSystemSettings: async (data: UpdateSystemSettingsInput): Promise<SystemSettings> => {
    const res = await api.put('/settings/system', data);
    return res.data.data;
  },

  getProfile: async (): Promise<AdminProfile> => {
    const res = await api.get('/settings/profile');
    return res.data.data;
  },

  changePassword: async (data: ChangePasswordInput): Promise<void> => {
    await api.put('/settings/change-password', data);
  },
};
