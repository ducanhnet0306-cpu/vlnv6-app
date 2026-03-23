import { API_ENDPOINTS } from '@/constants/api';
import { DeviceInfo } from '@/lib/utils/device-info';
import { ApiResponse, privateIdentity, privateJob, publicIdentity, publicListing } from '@/services/fetch-base';

const privateJobGet = async <T>(url: string, token?: string): Promise<T | null> => {
  const resp = await privateJob(token).get(url);
  return resp.success ? (resp.data as T) : null;
};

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
  },
  login: async <T = any>(payload: {
    phone: string;
    password: string;
    captcha?: string;
    client_id?: string;
  }): Promise<ApiResponse<T>> => {
    return await publicIdentity().post('/v1/users/login', payload);
  },
  loginOtp: async <T = any>(payload: {
    otp: string;
    phone: string;
    is_2fa_app?: boolean;
    is_2fa_sms?: boolean;
    mac?: string;
    client_id?: string;
  }): Promise<ApiResponse<T>> => {
    return await publicIdentity().post('/v1/users/login-otp', payload);
  },
  checkPhoneExist: async <T = any>(phone: string): Promise<ApiResponse<T>> => {
    return await publicIdentity().get(`/v1/users/phone-exist?phone=${encodeURIComponent(phone)}`);
  },
  sendOtp: async <T = any>(payload: {
    phone: string;
    captcha?: string;
    is_register?: boolean;
    client_id?: string;
  }): Promise<ApiResponse<T>> => {
    return await publicIdentity().post('/v1/otps/send', payload);
  },
  verifyOtp: async <T = any>(payload: {
    phone: string;
    otp: string;
    captcha?: string;
    client_id?: string;
  }): Promise<ApiResponse<T>> => {
    return await publicIdentity().post('/v1/otps/verify', payload);
  },
  register: async <T = any>(payload: {
    phone: string;
    password: string;
    otp: string;
    otp_verify?: string;
    verify_hash?: string;
    role_id?: number;
    captcha?: string;
    client_id?: string;
  }): Promise<ApiResponse<T>> => {
    return await publicIdentity().post('/v1/users/register', payload);
  },
  selfIdentity: async <T = any>(): Promise<ApiResponse<T>> => {
    return await privateIdentity().get('/v1/users/self');
  },
  selfListing: async <T>(token?: string): Promise<T | null> => {
    return await privateJobGet(`${API_ENDPOINTS.USER.SELF}`, token);
  }
};
