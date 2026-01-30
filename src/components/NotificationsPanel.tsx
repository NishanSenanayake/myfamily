import { useState, useEffect } from 'react';
import { X, Check, XCircle, Users, Bell } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { ProfileAvatar } from './ProfileAvatar';

interface JoinRequest {
  id: string;
  family_id: string;
  sender_id: string;
  recipient_email: string;
  status: string;
  created_at: string;
  family: {
    name: string;
    icon: string;
    image_url?: string | null;
  };
  sender: {
    full_name: string;
    email: string;
    avatar_url?: string | null;
  };
}

interface CheckInNotification {
  id: string;
  notification_type: string;
  message: string;
  created_at: string;
  is_read: boolean;
  related_user: {
    full_name: string;
    avatar_url?: string | null;
  } | null;
}

interface NotificationsPanelProps {
  onClose: () => void;
  onRequestHandled: () => void;
}

export function NotificationsPanel({ onClose, onRequestHandled }: NotificationsPanelProps) {
  const { user } = useAuth();
  const [requests, setRequests] = useState<JoinRequest[]>([]);
  const [notifications, setNotifications] = useState<CheckInNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    loadRequests();
    loadNotifications();
  }, [user]);

  async function loadRequests() {
    if (!user) return;

    try {
      const { data, error: fetchError } = await supabase
        .from('family_join_requests')
        .select(`
          *,
          family:families(name, icon, image_url),
          sender:profiles!family_join_requests_sender_id_fkey(full_name, email, avatar_url)
        `)
        .eq('recipient_email', user.email)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      setRequests(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }

  async function loadNotifications() {
    if (!user) return;

    try {
      console.log('📥 Loading notifications for user:', user.id);

      const { data, error: fetchError } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_read', false)
        .order('created_at', { ascending: false });

      if (fetchError) {
        console.error('❌ Error loading notifications:', fetchError);
        throw fetchError;
      }

      console.log('✅ Raw notifications data:', data);

      if (!data || data.length === 0) {
        console.log('ℹ️ No notifications found');
        setNotifications([]);
        return;
      }

      const notificationsWithProfiles = await Promise.all(
        data.map(async (notification) => {
          if (!notification.related_user_id) {
            return {
              ...notification,
              related_user: null,
            };
          }

          const { data: profileData } = await supabase
            .from('profiles')
            .select('full_name, avatar_url')
            .eq('id', notification.related_user_id)
            .maybeSingle();

          return {
            ...notification,
            related_user: profileData,
          };
        })
      );

      console.log('✅ Notifications with profiles:', notificationsWithProfiles);
      setNotifications(notificationsWithProfiles);
    } catch (err) {
      console.error('❌ Failed to load notifications:', err);
    }
  }

  async function handleRequest(requestId: string, action: 'accept' | 'reject') {
    if (!user) return;

    setProcessingId(requestId);
    setError('');

    try {
      const request = requests.find(r => r.id === requestId);
      if (!request) return;

      if (action === 'accept') {
        const { error: memberError } = await supabase
          .from('family_members')
          .insert({
            family_id: request.family_id,
            user_id: user.id,
          });

        if (memberError && !memberError.message.includes('duplicate key')) {
          throw memberError;
        }
      }

      const { error: updateError } = await supabase
        .from('family_join_requests')
        .update({
          status: action === 'accept' ? 'accepted' : 'rejected',
          updated_at: new Date().toISOString(),
        })
        .eq('id', requestId);

      if (updateError) throw updateError;

      setRequests(prev => prev.filter(r => r.id !== requestId));
      onRequestHandled();

      if (action === 'accept') {
        setTimeout(() => {
          window.location.reload();
        }, 500);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process request');
    } finally {
      setProcessingId(null);
    }
  }

  async function dismissNotification(notificationId: string) {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      onRequestHandled();
    } catch (err) {
      console.error('Failed to dismiss notification:', err);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Bell className="w-6 h-6" />
            Notifications
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : requests.length === 0 && notifications.length === 0 ? (
            <div className="text-center py-8">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No notifications</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className="bg-gradient-to-br from-warm-pink-50 to-warm-orange-50 rounded-xl p-4 border border-warm-pink-100"
                >
                  <div className="flex items-start gap-3">
                    <ProfileAvatar
                      fullName={notification.related_user?.full_name || 'Family Member'}
                      avatarUrl={notification.related_user?.avatar_url}
                      size="md"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-warm-pink-700 font-medium mb-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-warm-orange-600">
                        {new Date(notification.created_at).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => dismissNotification(notification.id)}
                      className="text-gray-400 hover:text-gray-600 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {requests.map((request) => (
                <div
                  key={request.id}
                  className="bg-gradient-to-br from-blue-50 to-sky-50 rounded-xl p-4 border border-blue-100"
                >
                  <div className="flex items-start gap-3 mb-4">
                    <div className="flex flex-col items-center gap-2">
                      <ProfileAvatar
                        fullName={request.sender.full_name}
                        avatarUrl={request.sender.avatar_url}
                        size="md"
                      />
                      {request.family.image_url ? (
                        <img
                          src={request.family.image_url}
                          alt={request.family.name}
                          className="w-8 h-8 rounded-lg object-cover border-2 border-white shadow-sm"
                        />
                      ) : (
                        <div className="text-xl">{request.family.icon}</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-600 mb-1">
                        <span className="font-semibold text-gray-800">{request.sender.full_name}</span>
                        {' '}invited you to join
                      </p>
                      <p className="font-semibold text-gray-800">{request.family.name}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(request.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRequest(request.id, 'accept')}
                      disabled={processingId === request.id}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      <Check className="w-4 h-4" />
                      Accept
                    </button>
                    <button
                      onClick={() => handleRequest(request.id, 'reject')}
                      disabled={processingId === request.id}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mt-4">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
