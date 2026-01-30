import { Alert, Linking, Platform } from 'react-native';
import { RuntimeInfo } from '.';
import * as Updates from 'expo-updates';

async function checkUpdateAsync() {
    try {
      const update = await Updates.checkForUpdateAsync();

      if (update.isAvailable) {
        await Updates.fetchUpdateAsync();
        await Updates.reloadAsync();
      }
    } catch (error) {
      //alert(`Error fetching latest Expo update: ${error}`);
    }
  }

export async function checkVersion() {
  const channel = RuntimeInfo.channel;
  
  if (channel === 'production') {
    const shouldUpgrade = await showUpgradePrompt();
    
    if (shouldUpgrade) {
      const storeUrl = Platform.select({
        ios: 'https://apps.apple.com/app/chatapp/id123456',
        android: 'market://details?id=net.dinhanh.vieclam',
      });
      
      if (storeUrl) Linking.openURL(storeUrl);
    }
  }
}

function showUpgradePrompt() {
  return new Promise((resolve) => {
    Alert.alert(
      'New Version Available',
      'ChatApp V2 is now available with video calling and new features!',
      [
        {
          text: 'Later',
          onPress: () => resolve(false),
          style: 'cancel',
        },
        {
          text: 'Upgrade Now',
          onPress: () => resolve(true),
        },
      ]
    );
  });
}