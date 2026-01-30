import { useEffect, useState, useCallback } from 'react';
import * as Updates from 'expo-updates';
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Alert } from 'react-native';
import { getDeviceInfo } from '@/lib/utils/device-info';
import { userService } from '@/services/user-service';


interface UpdateSetting {
  allow: boolean;
  force: boolean;
  version: string;
}

interface UpdateState {
  isChecking: boolean;
  isDownloading: boolean;
  error: string | null;
  lastCheckTime: Date | null;
}

const BACKGROUND_UPDATE_TASK = 'background-update-check';

const getDeviceSetting = async (): Promise<UpdateSetting | null> => {
  try {
    const deviceInfo = await getDeviceInfo();
    return await userService.getDeviceSetting<UpdateSetting>(deviceInfo);
  } catch {
  }
  return null;
};

TaskManager.defineTask(BACKGROUND_UPDATE_TASK, async () => {
  try {
    console.log('Background task: Kiểm tra update...');

    if (!__DEV__) {
      const setting = await getDeviceSetting();

      if (setting && setting.allow) {
        const update = await Updates.checkForUpdateAsync();

        if (update.isAvailable) {
          await Updates.fetchUpdateAsync();
          console.log('Background task: Update đã được tải');
        }
      }
    }

    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (error) {
    console.error('Background task error:', error);
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

export const useAppUpdate = () => {
  const [updateState, setUpdateState] = useState<UpdateState>({
    isChecking: false,
    isDownloading: false,
    error: null,
    lastCheckTime: null,
  });

  const fetchUpdateAsync = useCallback(async () => {
    setUpdateState(prev => ({ ...prev, isDownloading: true }));

    try {
      await Updates.fetchUpdateAsync();

      Alert.alert(
        'Cập nhật hoàn tất',
        'Ứng dụng sẽ khởi động lại để áp dụng bản cập nhật.',
        [
          {
            text: 'Khởi động lại',
            onPress: async () => {
              await Updates.reloadAsync();
            },
          },
        ],
        { cancelable: false }
      );
    } catch (error) {
      console.error('Lỗi khi tải update:', error);
      setUpdateState(prev => ({
        ...prev,
        isDownloading: false,
        error: error instanceof Error ? error.message : 'Lỗi tải update',
      }));

      Alert.alert(
        'Lỗi cập nhật',
        'Không thể tải bản cập nhật. Vui lòng thử lại sau.'
      );
    }
  }, []);

  const checkUpdate = useCallback(async () => {
    if (__DEV__) {
      console.log('Bỏ qua kiểm tra update ở chế độ development');
      return;
    }

    setUpdateState(prev => ({ ...prev, isChecking: true, error: null }));

    try {
      const setting = await getDeviceSetting();
      if (setting && !setting.allow) return;


      const update = await Updates.checkForUpdateAsync();

      if (update.isAvailable) {
        Alert.alert(
          'Cập nhật mới',
          'Có phiên bản mới của ứng dụng. Bạn có muốn cập nhật ngay không?',
          [
            {
              text: 'Để sau',
              style: 'cancel',
              onPress: () => {
                setUpdateState(prev => ({
                  ...prev,
                  isChecking: false,
                  lastCheckTime: new Date(),
                }));
              },
            },
            {
              text: 'Cập nhật',
              onPress: async () => {
                await fetchUpdateAsync();
              },
            },
          ],
          { cancelable: false }
        );
      } else {
        setUpdateState(prev => ({
          ...prev,
          isChecking: false,
          lastCheckTime: new Date(),
        }));
      }
    } catch (error) {
      setUpdateState(prev => ({
        ...prev,
        isChecking: false,
        error: error instanceof Error ? error.message : 'Lỗi kiểm tra update',
        lastCheckTime: new Date(),
      }));
    }
  }, []);


  const registerTask = useCallback(async () => {
    try {
      const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
      if (isExpoGo) return;

      const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_UPDATE_TASK);

      if (!isRegistered) {
        BackgroundTask.registerTaskAsync(BACKGROUND_UPDATE_TASK);
      }
    } catch (error) {
      console.error('Lỗi khi đăng ký background task:', error);
    }
  }, []);

  const unRegisterTask = useCallback(async () => {
    await BackgroundTask.unregisterTaskAsync(BACKGROUND_UPDATE_TASK)
  }, []);


  useEffect(() => {
    const initialize = async () => {
      const setting = await getDeviceSetting();
      if (setting && setting.allow) {
        await checkUpdate();
      }

      await registerTask();
    };

    initialize();

    return () => { unRegisterTask(); };
  }, []);

  const manualCheckUpdate = useCallback(async () => {
    await getDeviceSetting();
    await checkUpdate();
  }, [getDeviceSetting, checkUpdate]);

  return {
    updateState,
    manualCheckUpdate,
    registerTask,
    unRegisterTask,
  };
};

export default useAppUpdate;