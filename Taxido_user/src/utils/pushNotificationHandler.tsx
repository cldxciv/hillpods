import messaging from '@react-native-firebase/messaging';
import { Platform, PermissionsAndroid } from 'react-native';
import PushNotification from 'react-native-push-notification';
import AsyncStorage from '@react-native-async-storage/async-storage';


export async function requestUserPermission() {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
      console.warn('Notification permission denied');
      return;
    }
  }

  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    await getFCMToken();
  }
}


export async function getFCMToken() {
  try {
    const fcmToken = await messaging().getToken();
    if (fcmToken) {
      console.log('FCM Token retrieved:', fcmToken.substring(0, 20) + '...');
      await AsyncStorage.setItem('fcmToken', fcmToken);
      return fcmToken;
    } else {
      console.warn('No FCM token received');
    }
  } catch (e) {
    console.error('Error getting FCM token:', e);
  }
  return null;
}


export function NotificationServices() {
  if (Platform.OS === 'android') {
    PushNotification.createChannel(
      {
        channelId: 'default-channel',
        channelName: 'Default Channel',
        importance: 4,
        vibrate: true,
        playSound: true,
        soundName: 'default',
      },
      created => console.log(`📢 Notification channel created: '${created}'`)
    );
  }


  const unsubscribe = messaging().onMessage(async remoteMessage => {
    console.log('📩 Foreground notification received:', JSON.stringify(remoteMessage, null, 2));

    PushNotification.localNotification({
      channelId: 'default-channel',
      title: remoteMessage.notification?.title || 'New Message',
      message: remoteMessage.notification?.body || '',
      bigPictureUrl: remoteMessage.notification?.android?.imageUrl,
      smallIcon: 'ic_notification',
      playSound: true,
      soundName: 'default',
      priority: 'high',
    });
  });

  return unsubscribe;
}


messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('📩 Background notification received:', JSON.stringify(remoteMessage, null, 2));
});
