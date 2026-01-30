import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { CheckInTime } from '../types';

interface UserSettings {
  daily_checkin_time: string;
  checkin_times: CheckInTime[];
  notifications_enabled: boolean;
}

export function useCheckInNotifications(onCheckInTime: () => void) {
  const { user } = useAuth();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [triggeredTimesToday, setTriggeredTimesToday] = useState<Set<string>>(() => {
    if (user) {
      const stored = localStorage.getItem(`triggeredCheckInTimes_${user.id}`);
      if (stored) {
        try {
          const data = JSON.parse(stored);
          if (data.date === new Date().toDateString()) {
            return new Set(data.times);
          }
        } catch (e) {
          console.error('Error parsing triggered times:', e);
        }
      }
    }
    return new Set();
  });

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  useEffect(() => {
    if (user) {
      const stored = localStorage.getItem(`triggeredCheckInTimes_${user.id}`);
      if (stored) {
        try {
          const data = JSON.parse(stored);
          if (data.date === new Date().toDateString()) {
            setTriggeredTimesToday(new Set(data.times));
          } else {
            setTriggeredTimesToday(new Set());
          }
        } catch (e) {
          setTriggeredTimesToday(new Set());
        }
      }
    }
  }, [user]);

  const requestNotificationPermission = useCallback(async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      return permission;
    }
    return Notification.permission;
  }, []);

  useEffect(() => {
    if (!user) return;

    async function loadSettings() {
      try {
        const { data, error } = await supabase
          .from('user_settings')
          .select('daily_checkin_time, checkin_times, notifications_enabled')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) throw error;
        if (data) {
          setSettings({
            daily_checkin_time: data.daily_checkin_time,
            checkin_times: (data.checkin_times as CheckInTime[]) || [],
            notifications_enabled: data.notifications_enabled
          });
        }
      } catch (error) {
        console.error('Error loading user settings:', error);
      }
    }

    loadSettings();

    const channel = supabase
      .channel('user_settings_changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'user_settings',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.new) {
            setSettings({
              daily_checkin_time: payload.new.daily_checkin_time,
              checkin_times: (payload.new.checkin_times as CheckInTime[]) || [],
              notifications_enabled: payload.new.notifications_enabled,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const checkIfCheckInTime = useCallback(async () => {
    if (!settings || !settings.notifications_enabled || !user || !settings.checkin_times) return;

    const now = new Date();
    const today = now.toDateString();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTimeInMinutes = currentHour * 60 + currentMinute;

    const enabledTimes = settings.checkin_times.filter(ct => ct.enabled);

    for (const checkInTime of enabledTimes) {
      const timeKey = checkInTime.time;

      if (triggeredTimesToday.has(timeKey)) {
        continue;
      }

      const [targetHour, targetMinute] = checkInTime.time.split(':').map(Number);
      const targetTimeInMinutes = targetHour * 60 + targetMinute;

      if (currentTimeInMinutes >= targetTimeInMinutes && currentTimeInMinutes < targetTimeInMinutes + 2) {
        const newTriggered = new Set(triggeredTimesToday);
        newTriggered.add(timeKey);
        setTriggeredTimesToday(newTriggered);

        if (user) {
          localStorage.setItem(
            `triggeredCheckInTimes_${user.id}`,
            JSON.stringify({ date: today, times: Array.from(newTriggered) })
          );
        }

        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);

        const { data: checkInData } = await supabase
          .from('check_ins')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', startOfDay.toISOString())
          .maybeSingle();

        if (!checkInData) {
          if (notificationPermission === 'granted') {
            const notification = new Notification(`Time for ${checkInTime.label} Check-In!`, {
              body: 'How are you feeling? Share with your family.',
              icon: '/favicon.ico',
              badge: '/favicon.ico',
              tag: 'checkin-reminder',
            });

            notification.onclick = () => {
              window.focus();
              notification.close();
              onCheckInTime();
            };
          }

          onCheckInTime();
        }

        break;
      }
    }
  }, [settings, notificationPermission, triggeredTimesToday, user, onCheckInTime]);

  useEffect(() => {
    if (!settings || !settings.notifications_enabled) return;

    checkIfCheckInTime();

    const interval = setInterval(() => {
      checkIfCheckInTime();
    }, 30000);

    return () => clearInterval(interval);
  }, [settings, checkIfCheckInTime]);

  return {
    requestNotificationPermission,
    notificationPermission,
    notificationsEnabled: settings?.notifications_enabled ?? false,
  };
}
