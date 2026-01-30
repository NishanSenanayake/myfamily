import { useState, useEffect } from 'react';
import { X, Clock, Bell, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { CheckInTime } from '../types';

interface UserSettingsProps {
  onClose: () => void;
}

export function UserSettings({ onClose }: UserSettingsProps) {
  const { user } = useAuth();
  const [checkInTimes, setCheckInTimes] = useState<CheckInTime[]>([
    { time: '09:00', enabled: true, label: 'Morning' }
  ]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [browserPermission, setBrowserPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    loadSettings();
    if ('Notification' in window) {
      setBrowserPermission(Notification.permission);
    }
  }, [user]);

  async function handleNotificationToggle(enabled: boolean) {
    setError('');
    if (enabled && 'Notification' in window) {
      if (Notification.permission === 'default') {
        const permission = await Notification.requestPermission();
        setBrowserPermission(permission);
        if (permission === 'granted') {
          setNotificationsEnabled(true);
        } else {
          setNotificationsEnabled(false);
        }
      } else if (Notification.permission === 'granted') {
        setNotificationsEnabled(true);
      } else {
        setNotificationsEnabled(false);
        setError('Browser notifications are blocked. Please enable them in your browser settings.');
      }
    } else {
      setNotificationsEnabled(enabled);
    }
  }

  async function loadSettings() {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        if (data.checkin_times && Array.isArray(data.checkin_times)) {
          setCheckInTimes(data.checkin_times as CheckInTime[]);
        }
        setNotificationsEnabled(data.notifications_enabled);
      }
    } catch (err) {
      console.error('Error loading settings:', err);
    }
  }

  function addCheckInTime() {
    if (checkInTimes.length >= 3) {
      setError('Maximum 3 check-in times allowed');
      return;
    }

    const labels = ['Morning', 'Afternoon', 'Evening', 'Night'];
    const usedLabels = checkInTimes.map(ct => ct.label);
    const availableLabel = labels.find(l => !usedLabels.includes(l)) || `Time ${checkInTimes.length + 1}`;

    setCheckInTimes([
      ...checkInTimes,
      { time: '12:00', enabled: false, label: availableLabel }
    ]);
  }

  function removeCheckInTime(index: number) {
    if (checkInTimes.length <= 1) {
      setError('At least one check-in time is required');
      return;
    }
    setCheckInTimes(checkInTimes.filter((_, i) => i !== index));
  }

  function updateCheckInTime(index: number, updates: Partial<CheckInTime>) {
    setCheckInTimes(checkInTimes.map((ct, i) =>
      i === index ? { ...ct, ...updates } : ct
    ));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      const hasEnabledTime = checkInTimes.some(ct => ct.enabled);
      if (!hasEnabledTime && notificationsEnabled) {
        setError('Please enable at least one check-in time or disable notifications');
        setLoading(false);
        return;
      }

      const { error: updateError } = await supabase
        .from('user_settings')
        .update({
          checkin_times: checkInTimes,
          notifications_enabled: notificationsEnabled,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 w-full max-w-md border-2 border-warm-pink-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-warm-pink-700">Settings</h2>
          <button
            onClick={onClose}
            className="text-warm-pink-400 hover:text-warm-pink-600 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center gap-2 text-sm font-medium text-warm-pink-700">
                <Clock className="w-4 h-4" />
                Daily Check-In Times
              </label>
              {checkInTimes.length < 3 && (
                <button
                  type="button"
                  onClick={addCheckInTime}
                  className="flex items-center gap-1 text-xs font-medium text-warm-orange-600 hover:text-warm-orange-700 transition"
                >
                  <Plus className="w-3 h-3" />
                  Add Time
                </button>
              )}
            </div>

            <div className="space-y-3">
              {checkInTimes.map((checkInTime, index) => (
                <div key={index} className="bg-warm-pink-50 border-2 border-warm-pink-200 rounded-xl p-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={checkInTime.enabled}
                      onChange={(e) => updateCheckInTime(index, { enabled: e.target.checked })}
                      className="w-5 h-5 text-warm-orange-500 border-2 border-warm-pink-300 rounded focus:ring-2 focus:ring-warm-orange-400"
                    />
                    <input
                      type="text"
                      value={checkInTime.label}
                      onChange={(e) => updateCheckInTime(index, { label: e.target.value })}
                      className="flex-1 px-3 py-2 border-2 border-warm-pink-200 rounded-lg focus:ring-2 focus:ring-warm-orange-400 focus:border-warm-orange-400 outline-none transition text-sm font-medium"
                      placeholder="Label"
                    />
                    <input
                      type="time"
                      value={checkInTime.time}
                      onChange={(e) => updateCheckInTime(index, { time: e.target.value })}
                      className="px-3 py-2 border-2 border-warm-pink-200 rounded-lg focus:ring-2 focus:ring-warm-orange-400 focus:border-warm-orange-400 outline-none transition text-sm"
                    />
                    {checkInTimes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCheckInTime(index)}
                        className="text-warm-pink-400 hover:text-warm-pink-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-2 text-xs text-warm-orange-600">
              Configure up to 3 check-in times. Enable the times you want to be reminded about.
            </p>
          </div>

          <div className="bg-warm-blue-50 border-2 border-warm-blue-200 rounded-xl p-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <div className="relative flex-shrink-0 mt-1">
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={(e) => handleNotificationToggle(e.target.checked)}
                  className="sr-only"
                />
                <div
                  className={`w-14 h-8 rounded-full transition-colors ${
                    notificationsEnabled ? 'bg-gradient-to-r from-warm-pink-500 to-warm-orange-500' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform shadow-md ${
                      notificationsEnabled ? 'translate-x-6' : ''
                    }`}
                  />
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Bell className="w-4 h-4 text-warm-pink-600" />
                  <span className="text-sm font-semibold text-warm-pink-700">
                    Remind Me to Check In
                  </span>
                </div>
                <p className="text-xs text-warm-orange-700 leading-relaxed">
                  Get a browser notification and automatic prompt when it's time for your daily check-in
                </p>
                {browserPermission === 'denied' && (
                  <p className="text-xs text-red-600 mt-2 font-medium">
                    Browser notifications are blocked. Please enable them in your browser settings.
                  </p>
                )}
                {notificationsEnabled && browserPermission === 'granted' && (
                  <p className="text-xs text-green-600 mt-2 font-medium">
                    {checkInTimes.filter(ct => ct.enabled).length > 0 ? (
                      <>
                        Active reminders: {checkInTimes.filter(ct => ct.enabled).map(ct => `${ct.label} (${ct.time})`).join(', ')}
                      </>
                    ) : (
                      'No check-in times enabled. Enable at least one time above.'
                    )}
                  </p>
                )}
              </div>
            </label>
          </div>

          {error && (
            <div className="bg-warm-pink-50 border-2 border-warm-pink-300 text-warm-pink-800 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-warm-blue-50 border-2 border-warm-blue-300 text-warm-blue-800 px-4 py-3 rounded-xl text-sm">
              Settings saved successfully!
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-warm-pink-50 hover:bg-warm-pink-100 text-warm-pink-700 font-semibold py-3 rounded-xl transition border-2 border-warm-pink-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-warm-pink-500 via-warm-orange-500 to-warm-blue-500 hover:from-warm-pink-600 hover:via-warm-orange-600 hover:to-warm-blue-600 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50 shadow-lg"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
