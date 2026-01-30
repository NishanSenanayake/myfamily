import { useState } from 'react';
import { X } from 'lucide-react';
import { MoodAvatar } from './MoodAvatar';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Mood } from '../types';

interface CheckInModalProps {
  familyId: string;
  onClose: () => void;
  onCheckInComplete: () => void;
}

const allMoods: Mood[] = ['Fine', 'Relaxing', 'Busy', 'Sad', 'Angry', 'Gym', 'School', 'Work'];

export function CheckInModal({ familyId, onClose, onCheckInComplete }: CheckInModalProps) {
  const [selectedMoods, setSelectedMoods] = useState<Mood[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  function toggleMood(mood: Mood) {
    setSelectedMoods((prev) =>
      prev.includes(mood) ? prev.filter((m) => m !== mood) : [...prev, mood]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || selectedMoods.length === 0) return;

    setError('');
    setLoading(true);

    try {
      const { data: checkInData, error: checkInError } = await supabase
        .from('check_ins')
        .insert({
          user_id: user.id,
          family_id: familyId,
          moods: selectedMoods,
        })
        .select()
        .single();

      if (checkInError) throw checkInError;

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle();

      const userName = profile?.full_name || 'A family member';
      const moodList = selectedMoods.join(', ');

      const { data: familyMembers } = await supabase
        .from('family_members')
        .select('user_id')
        .eq('family_id', familyId)
        .neq('user_id', user.id);

      if (familyMembers && familyMembers.length > 0) {
        console.log('📧 Creating notifications for family members:', familyMembers);

        const { data: notificationSettings, error: settingsError } = await supabase
          .from('notification_settings')
          .select('user_id')
          .eq('family_id', familyId)
          .eq('notify_on_checkin', true)
          .in('user_id', familyMembers.map(m => m.user_id));

        if (settingsError) {
          console.error('❌ Error fetching notification settings:', settingsError);
        } else {
          console.log('⚙️ Notification settings found:', notificationSettings);
        }

        if (notificationSettings && notificationSettings.length > 0) {
          const notifications = notificationSettings.map(setting => ({
            user_id: setting.user_id,
            family_id: familyId,
            notification_type: 'checkin' as const,
            related_user_id: user.id,
            related_check_in_id: checkInData.id,
            message: `${userName} checked in feeling ${moodList}`,
          }));

          console.log('📝 Attempting to insert notifications:', notifications);

          const { data: insertedNotifications, error: notificationError } = await supabase
            .from('notifications')
            .insert(notifications)
            .select();

          if (notificationError) {
            console.error('❌ Error inserting notifications:', notificationError);
            console.error('Error details:', JSON.stringify(notificationError, null, 2));
          } else {
            console.log('✅ Successfully created notifications:', insertedNotifications);
          }
        } else {
          console.log('⚠️ No users to notify (either no settings or all disabled)');
        }
      } else {
        console.log('ℹ️ No other family members to notify');
      }

      onCheckInComplete();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check in');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">How are you doing today?</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <p className="text-sm text-gray-600 mb-4">Select one or more moods</p>
            <div className="grid grid-cols-4 gap-4">
              {allMoods.map((mood) => (
                <MoodAvatar
                  key={mood}
                  mood={mood}
                  selected={selectedMoods.includes(mood)}
                  onClick={() => toggleMood(mood)}
                />
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-3 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || selectedMoods.length === 0}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Checking in...' : 'Check In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
