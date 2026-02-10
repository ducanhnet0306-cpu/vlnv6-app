import { DeviceInfo } from '@/lib/utils/device-info';
import { publicIdentity, publicListing } from '@/services/fetch-base';

export const userService = {
  registerDevice: async <T>(deviceInfo: DeviceInfo) => {
    const resp = await publicIdentity().post('/v1/devices', deviceInfo);
    return resp.success ? (resp.data as T) : null;
  },
  updateDevice: async <T>(deviceInfo: DeviceInfo) => {
    const resp = await publicIdentity().put('/v1/devices', deviceInfo);
    return resp.success ? (resp.data as T) : null;
  },
  getDeviceSetting: async <T>(deviceInfo: DeviceInfo) => {
    const resp = await publicIdentity().post('/v1/devices/setting', deviceInfo);
    return resp.success ? (resp.data as T) : null;
  },
  self: async <T>(): Promise<T | null> => {
    const resp = await publicListing().get('/v1/users/self');
    return resp.success ? (resp.data as T) : null;
  }
};
