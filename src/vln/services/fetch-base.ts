import { Platform } from "react-native";
import { StorageService } from "./storage-service";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || '';

export interface ApiError {
  code: string;
  message: string;
}

export interface ApiResponse<T = any> {
  data: T | null;
  success: boolean;
  error: ApiError | null;
}

const errors: { [key: string]: string } = {
  "400": 'Dữ liệu yêu cầu không hợp lệ!',
  "403": 'Bạn không thể thực hiện thao tác này!',
  "404": 'Không tìm thấy dữ liệu!',
  unauthorized: 'Bạn cần phải đăng nhập!',
  general: 'Có lỗi xảy ra trong quá trình xử lý, bạn hãy thử lại sau!'
};

export const version = process.env.NEXT_PUBLIC_VERSION || process.env.EXPO_PUBLIC_VERSION;

class Http {
  private baseUrl: string;
  private useToken: boolean = false;
  private accToken: string = '';

  constructor(baseUrl: string, useToken: boolean = false, accToken: string = '') {
    this.baseUrl = baseUrl;
    this.useToken = useToken;
    this.accToken = accToken;
  }

  private async createRequest(method: string, body?: any, isUpload: boolean = false): Promise<any> {
    const res: any = {
      method,
      headers: isUpload ? {} : { 'Content-Type': 'application/json' },
    };
    if (body) {
      res.body = isUpload ? body : JSON.stringify(body);
    }

    if (this.useToken) {
      const token = this.accToken ? this.accToken : await StorageService.getToken();
      if (token) {
        res.headers['Authorization'] = `Bearer ${token}`;
      }
    }
    const clientId = await StorageService.getClientId();
    if (clientId) {
      res.headers['X-Client-Id'] = clientId;
    }
    if (version) {
      res.headers['X-App-Version'] = version;
    }
    res.headers['X-Platform'] = Platform.OS;
    return res;
  }

  private async execute<T>(method: string, url: string, body?: any, isUpload: boolean = false): Promise<ApiResponse<T>> {
    if (__DEV__) console.log(`[${method}] ${this.baseUrl + url}`);
    try {
      const options = await this.createRequest(method, body, isUpload);
      const res = await fetch(this.baseUrl + url, options);
      const status = res.status;

      if ([400, 403, 404].includes(status) || status >= 500) {
        return {
          success: false,
          data: null,
          error: await res.json().catch(() => ({ message: errors[status.toString()] || errors.general }))
        };
      }
      else if (status === 401) {
        return {
          success: false,
          data: null,
          error: { code: 'unauthorized', message: errors.unauthorized }
        };
      }

      if (!res.ok) return Promise.reject(res);

      return { success: true, data: await res.json(), error: null };

    } catch (error: any) {
      return {
        success: false,
        data: null,
        error: { code: 'general', message: error.message || errors.general, }
      };
    }
  }

  get = <T>(url: string): Promise<ApiResponse<T>> => this.execute<T>('GET', url);
  post = <T>(url: string, body?: any): Promise<ApiResponse<T>> => this.execute<T>('POST', url, body);
  put = <T>(url: string, body?: any): Promise<ApiResponse<T>> => this.execute<T>('PUT', url, body);
  delete = <T>(url: string, body?: any): Promise<ApiResponse<T>> => this.execute<T>('DELETE', url, body);
  upload = <T>(url: string, body?: any): Promise<ApiResponse<T>> => this.execute<T>('POST', url, body, true);
}

export const getApiUrl = (baseUrl: string, p: string): string => {
  return baseUrl + p;
};

export const callApi = async <T>(fn: (p: any) => Promise<ApiResponse<T>>, p: any): Promise<T | null> => {
  const resp = await fn(p);
  return resp.success ? (resp.data as T) : null;
};

export const createFetch = (appName: string, useToken: boolean, accToken: string = '', baseUrl: string = BASE_URL) => new Http(getApiUrl(baseUrl,appName), useToken, accToken);

export const publicApi = () => createFetch('', false);
export const publicJob = () => createFetch('/job', false);
export const privateJob = (token?: string) => createFetch('/job', true, token);
export const privateListing = () => createFetch('/listing', true);
export const publicListing = () => createFetch('/listing', false);
export const privateIdentity = () => createFetch('/identity', true);
export const publicIdentity = () => createFetch('/identity', false);
export const privateWallet = () => createFetch('/wallet', true);