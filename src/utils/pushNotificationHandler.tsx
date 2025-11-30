import messaging from '@react-native-firebase/messaging';
import { Platform, PermissionsAndroid } from 'react-native';
import PushNotification from 'react-native-push-notification';
import Sound from 'react-native-sound';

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

async function getFCMToken() {
  try {
    const fcmToken = await messaging().getToken();
    if (fcmToken) {
      console.log('FCM Token retrieved:', fcmToken.substring(0, 20) + '...');
    } else {
      console.warn('No FCM token received');
    }
  } catch (e) {
    console.error('Error getting FCM token:', e);
  }
}

export async function getFcmToken() {
  try {
    const fcmToken = await messaging().getToken();
    if (fcmToken) {
      console.log('FCM Token:', fcmToken.substring(0, 20) + '...');
      return fcmToken;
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
        soundName: 'notification_sound.mp3',
      },
      created => console.log(`📢 Notification channel created: '${created}'`)
    );
  }

  let isPlaying = false;
  let soundInstance = null;


  const playNotificationTone = () => {
    if (isPlaying) {
      return;
    }

    isPlaying = true;

    soundInstance = new Sound(
      'https://res.cloudinary.com/dwsbvqylx/video/upload/v1748766805/mixkit-urgent-simple-tone-loop-2976_ip7rwc.wav',
      null,
      (error) => {
        if (error) {
          isPlaying = false;
          return;
        }

        soundInstance.play();

        setTimeout(() => {
          if (soundInstance && isPlaying) {
            soundInstance.stop(() => {
              isPlaying = false;
            });
          }
        }, 5000);
      }
    );
  };

  const unsubscribe = messaging().onMessage(async remoteMessage => {
    console.log('📩 Foreground notification received:', JSON.stringify(remoteMessage, null, 2));
    PushNotification.localNotification({
      channelId: 'default-channel',
      title: remoteMessage.notification?.title || 'New Message',
      message: remoteMessage.notification?.body || '',
      bigPictureUrl: remoteMessage.notification?.android?.imageUrl,
      smallIcon: 'ic_launcher',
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



