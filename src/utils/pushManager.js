import api from '../api/axios';

/**
 * Convert VAPID public key from URL-safe Base64 to Uint8Array
 */
export function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/**
 * Check if Web Push is supported in the current environment
 */
export function isPushSupported() {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

/**
 * Get current browser notification permission
 */
export function getNotificationPermission() {
  if (!isPushSupported()) return 'unsupported';
  return Notification.permission; // 'default' | 'granted' | 'denied'
}

/**
 * Register Service Worker
 */
export async function registerServiceWorker() {
  if (!isPushSupported()) return null;
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
    });
    return registration;
  } catch (error) {
    console.error('Service worker registration failed:', error);
    return null;
  }
}

/**
 * Subscribe user to Web Push Notifications
 */
export async function subscribeToPushNotifications() {
  if (!isPushSupported()) {
    throw new Error('Push notifications are not supported in this browser.');
  }

  // 1. Check or ask for permission
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('Notification permission was not granted.');
  }

  // 2. Ensure Service Worker is ready
  await registerServiceWorker();
  const registration = await navigator.serviceWorker.ready;

  // 3. Check for existing subscription or create new
  let subscription = await registration.pushManager.getSubscription();

  const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
  if (!vapidPublicKey) {
    console.warn('VITE_VAPID_PUBLIC_KEY not set. Push subscription skipped.');
    return null;
  }

  if (!subscription) {
    const convertedKey = urlBase64ToUint8Array(vapidPublicKey);
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: convertedKey,
    });
  }

  // 4. Send subscription keys to TaskFlow backend
  const subJSON = subscription.toJSON();
  await api.post('/notifications/push-subscribe', {
    subscription: subJSON,
  });

  return subscription;
}

/**
 * Unsubscribe user from Web Push Notifications
 */
export async function unsubscribeFromPushNotifications() {
  if (!isPushSupported()) return;

  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();

    if (subscription) {
      // Notify backend
      try {
        await api.post('/notifications/push-unsubscribe', {
          endpoint: subscription.endpoint,
        });
      } catch (err) {
        console.warn('Backend push unsubscribe failed:', err);
      }

      // Unsubscribe locally
      await subscription.unsubscribe();
    }
  } catch (error) {
    console.error('Failed to unsubscribe from push notifications:', error);
  }
}

/**
 * Get active subscription status
 */
export async function getPushSubscription() {
  if (!isPushSupported()) return null;
  try {
    const registration = await navigator.serviceWorker.ready;
    return await registration.pushManager.getSubscription();
  } catch {
    return null;
  }
}
