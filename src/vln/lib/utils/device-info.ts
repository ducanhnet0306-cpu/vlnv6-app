import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import * as Application from 'expo-application';
import * as Updates from 'expo-updates';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { StorageService } from '@/services/storage-service';
import { isAndroid, isIOS } from './platform';

export interface DeviceOtherInfo {
  os_build_id: string | null;
  os_internal_build_id: string | null;
  os_name: string | null;
  os_support: string[] | null;
  memory: number | null;
  device_type: string | null;
  device_name: string | null;
  model_id: string | null;
  model_name: string | null;
  manufacturer: string | null;
  native_version: string | null;
  native_build: string | null;
}

export interface DeviceInfo {
  user_id: number | 0;
  client_id: string;
  device_id: string;
  token: string;
  platform: string;
  os_version: string | null;
  app_version: string | null;
  run_version: string | null;
  brand: string | null;
  model: string | null;
  latitude?: number;
  longitude?: number;
  is_device: boolean;
  data: DeviceOtherInfo;
  channel: string | null;
  update_id: string | null;
  updated_at: Date | null;
  installed_at: Date;
}

const getDeviceId = async () => {
  if (isIOS) {
    const idfv = await Application.getIosIdForVendorAsync();
    return idfv;
  } else if (isAndroid) {
    const androidId = Application.getAndroidId();
    return androidId;
  }
  return null;
};

export const getDeviceInfo = async (): Promise<DeviceInfo> => {
  const tokenData = await Notifications.getExpoPushTokenAsync({
    projectId: Constants.expoConfig?.extra?.eas?.projectId || '',
  });

  const data: DeviceOtherInfo = {
    os_build_id: Device.osBuildId,
    os_internal_build_id: Device.osInternalBuildId,
    os_name: Device.osName,
    os_support: Device.supportedCpuArchitectures,
    memory: Device.totalMemory,
    device_type: Device.deviceType !== null ? Device.DeviceType[Device.deviceType] : null,
    device_name: Device.deviceName,
    model_id: Device.modelId,
    model_name: Device.modelName,
    manufacturer: Device.manufacturer,
    native_version: Application.nativeApplicationVersion,
    native_build: Application.nativeBuildVersion
  }

  const deviceId = await getDeviceId();
  const clientId = await StorageService.getClientId();

  const resp: DeviceInfo = {
    user_id: 0,
    client_id: clientId,
    device_id: deviceId || clientId,
    token: tokenData.data,
    platform: Platform.OS,
    os_version: Device.osVersion,
    app_version: Constants.expoConfig?.version || '',
    run_version: Updates.runtimeVersion || '',
    brand: Device.brand,
    model: Device.modelName,
    is_device: Device.isDevice,
    data: data,
    channel: Updates.channel,
    update_id: Updates.updateId,
    updated_at: Updates.createdAt,
    installed_at: await Application.getInstallationTimeAsync()
  };

  return resp;
}