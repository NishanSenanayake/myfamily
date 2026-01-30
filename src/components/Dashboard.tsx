import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { CheckInModal } from './CheckInModal';
import { UserSettings } from './UserSettings';
import { FamilySettings } from './FamilySettings';
import { InviteModal } from './InviteModal';
import { NotificationsPanel } from './NotificationsPanel';
import { MoodAvatar } from './MoodAvatar';
import { ProfileAvatar } from './ProfileAvatar';
import { CloudShapes, FloatingHearts, FloatingStars, FloatingIcons } from './DecorativeElements';
import { useCheckInNotifications } from '../hooks/useCheckInNotifications';
import { Settings, LogOut, Plus, Users, Copy, Check, Image, Mail, Bell, BellOff } from 'lucide-react';
import type { Family, FamilyMemberWithProfile, CheckIn, Mood } from '../types';

export function Dashboard() {
  const { user, signOut } = useAuth();
  const [family, setFamily] = useState<Family | null>(null);
  const [members, setMembers] = useState<FamilyMemberWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showFamilySettings, setShowFamilySettings] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const [notifyOnCheckIn, setNotifyOnCheckIn] = useState(true);
  const [copied, setCopied] = useState(false);
  const [checkInNotification, setCheckInNotification] = useState<string | null>(null);

  const notifyOnCheckInRef = useRef(notifyOnCheckIn);

  useEffect(() => {
    notifyOnCheckInRef.current = notifyOnCheckIn;
    console.log('🔔 notifyOnCheckIn state changed to:', notifyOnCheckIn);
  }, [notifyOnCheckIn]);

  const handleCheckInTime = useCallback(() => {
    setShowCheckIn(true);
  }, []);

  const { requestNotificationPermission, notificationPermission } = useCheckInNotifications(handleCheckInTime);

  useEffect(() => {
    loadFamilyData();
    loadPendingRequests();
  }, [user]);

  useEffect(() => {
    if (family && user) {
      loadNotificationSettings();
    }
  }, [family?.id, user?.id]);

  useEffect(() => {
    if (notificationPermission === 'default') {
      requestNotificationPermission();
    }
  }, [notificationPermission, requestNotificationPermission]);

  useEffect(() => {
    if (!family || !user) {
      console.log('⚠️ Cannot set up subscription - missing:', {
        hasFamily: !!family,
        hasUser: !!user
      });
      return;
    }

    console.log('🔌 Setting up real-time subscriptions', {
      familyId: family.id,
      userId: user.id,
      notifyEnabled: notifyOnCheckInRef.current
    });

    const channel = supabase
      .channel(`family_updates_${family.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'check_ins',
          filter: `family_id=eq.${family.id}`,
        },
        async (payload: any) => {
          console.log('🔔 CHECK-IN EVENT RECEIVED!', {
            payload,
            currentUserId: user.id,
            checkInUserId: payload.new?.user_id,
            notifyEnabled: notifyOnCheckInRef.current
          });

          loadMembers(family.id);

          const checkInUserId = payload.new?.user_id;

          if (!checkInUserId) {
            console.log('❌ No user_id in payload');
            return;
          }

          if (checkInUserId === user.id) {
            console.log('ℹ️ Check-in is from current user, skipping notification');
            return;
          }

          console.log('✅ Check-in is from another user!');

          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', checkInUserId)
            .maybeSingle();

          if (profileError) {
            console.error('❌ Error fetching profile:', profileError);
            return;
          }

          if (!profileData) {
            console.log('❌ No profile found for user:', checkInUserId);
            return;
          }

          console.log('👤 Profile found:', profileData);

          if (notifyOnCheckInRef.current) {
            const message = `${profileData.full_name} just checked in!`;
            console.log('🎉 SHOWING NOTIFICATION:', message);

            setCheckInNotification(message);
            setTimeout(() => {
              console.log('⏰ Clearing notification');
              setCheckInNotification(null);
            }, 5000);

            if ('Notification' in window && Notification.permission === 'granted') {
              console.log('📢 Showing browser notification');
              new Notification('Family Check-in', {
                body: message,
                icon: '/icon.png',
              });
            } else {
              console.log('ℹ️ Browser notifications not available or not granted');
            }
          } else {
            console.log('🔕 Notifications disabled by user setting');
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload: any) => {
          console.log('🔔 NOTIFICATION EVENT RECEIVED!', payload);
          loadPendingRequests();
        }
      )
      .subscribe((status) => {
        console.log('📡 Subscription status:', status);
        if (status === 'SUBSCRIBED') {
          console.log('✅ Successfully subscribed to check-ins and notifications!');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('❌ Channel error!');
        } else if (status === 'TIMED_OUT') {
          console.error('❌ Subscription timed out!');
        } else if (status === 'CLOSED') {
          console.log('⚠️ Channel closed');
        }
      });

    return () => {
      console.log('🧹 Cleaning up subscription');
      supabase.removeChannel(channel);
    };
  }, [family?.id, user?.id]);

  async function loadFamilyData() {
    if (!user) return;

    try {
      const { data: memberData, error: memberError } = await supabase
        .from('family_members')
        .select('family_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (memberError) throw memberError;

      if (memberData) {
        const { data: familyData, error: familyError } = await supabase
          .from('families')
          .select('*')
          .eq('id', memberData.family_id)
          .single();

        if (familyError) throw familyError;

        setFamily(familyData);
        await loadMembers(familyData.id);
      }
    } catch (error) {
      console.error('Error loading family data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadMembers(familyId: string) {
    try {
      const { data: membersData, error: membersError } = await supabase
        .from('family_members')
        .select('*, profile:profiles(*)')
        .eq('family_id', familyId);

      if (membersError) throw membersError;

      const membersWithCheckins = await Promise.all(
        membersData.map(async (member) => {
          const { data: checkInData } = await supabase
            .from('check_ins')
            .select('*')
            .eq('user_id', member.user_id)
            .eq('family_id', familyId)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          return {
            ...member,
            profile: Array.isArray(member.profile) ? member.profile[0] : member.profile,
            latest_checkin: checkInData || undefined,
          } as FamilyMemberWithProfile;
        })
      );

      const sortedMembers = membersWithCheckins.sort((a, b) => {
        if (a.user_id === user?.id) return -1;
        if (b.user_id === user?.id) return 1;
        return 0;
      });

      setMembers(sortedMembers);
    } catch (error) {
      console.error('Error loading members:', error);
    }
  }

  async function loadNotificationSettings() {
    if (!user || !family) {
      console.log('⚠️ Cannot load notification settings - user or family not available');
      return;
    }

    console.log('📋 Loading notification settings', {
      userId: user.id,
      familyId: family.id
    });

    try {
      const { data, error } = await supabase
        .from('notification_settings')
        .select('*')
        .eq('user_id', user.id)
        .eq('family_id', family.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('❌ Error loading notification settings:', error);
        throw error;
      }

      if (data) {
        console.log('✅ Loaded notification settings:', data);
        console.log('🔔 Setting notifyOnCheckIn to:', data.notify_on_checkin);
        setNotifyOnCheckIn(data.notify_on_checkin);
      } else {
        console.log('📝 No notification settings found, creating default (enabled)');
        const { error: insertError } = await supabase
          .from('notification_settings')
          .insert({
            user_id: user.id,
            family_id: family.id,
            notify_on_checkin: true,
          });

        if (insertError) {
          console.error('❌ Error creating notification settings:', insertError);
          throw insertError;
        }
        console.log('✅ Created notification settings, setting to true');
        setNotifyOnCheckIn(true);
      }
    } catch (error) {
      console.error('❌ Error in loadNotificationSettings:', error);
    }
  }

  async function toggleNotificationSettings() {
    if (!user || !family) {
      console.log('⚠️ Cannot toggle - user or family not available');
      return;
    }

    const newValue = !notifyOnCheckIn;
    console.log('🔄 Toggling notification settings', {
      from: notifyOnCheckIn,
      to: newValue,
      userId: user.id,
      familyId: family.id
    });
    setNotifyOnCheckIn(newValue);

    try {
      const { error } = await supabase
        .from('notification_settings')
        .upsert({
          user_id: user.id,
          family_id: family.id,
          notify_on_checkin: newValue,
        }, {
          onConflict: 'user_id,family_id'
        });

      if (error) {
        console.error('❌ Error updating notification settings:', error);
        throw error;
      }
      console.log('✅ Notification settings updated successfully to:', newValue);
    } catch (error) {
      console.error('❌ Failed to update notification settings, reverting:', error);
      setNotifyOnCheckIn(!newValue);
    }
  }

  async function loadPendingRequests() {
    if (!user?.email) return;

    try {
      const { count: requestsCount, error: requestsError } = await supabase
        .from('family_join_requests')
        .select('*', { count: 'exact', head: true })
        .eq('recipient_email', user.email)
        .eq('status', 'pending');

      if (requestsError) throw requestsError;

      const { count: notificationsCount, error: notificationsError } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (notificationsError) throw notificationsError;

      setPendingRequestsCount((requestsCount || 0) + (notificationsCount || 0));
    } catch (error) {
      console.error('Error loading pending requests:', error);
    }
  }

  function getTodayCheckIn(member: FamilyMemberWithProfile): CheckIn | undefined {
    if (!member.latest_checkin) return undefined;

    const today = new Date();
    const checkInDate = new Date(member.latest_checkin.created_at);

    if (
      today.getFullYear() === checkInDate.getFullYear() &&
      today.getMonth() === checkInDate.getMonth() &&
      today.getDate() === checkInDate.getDate()
    ) {
      return member.latest_checkin;
    }

    return undefined;
  }

  function copyInviteCode() {
    if (family) {
      navigator.clipboard.writeText(family.invite_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-warm-gradient flex items-center justify-center">
        <div className="text-warm-orange-600">Loading...</div>
      </div>
    );
  }

  if (!family) {
    return null;
  }

  return (
    <div className="min-h-screen bg-warm-gradient relative overflow-hidden">
      <CloudShapes />
      <FloatingHearts />
      <FloatingStars />
      <FloatingIcons />

      {checkInNotification && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-[9999] pointer-events-none transition-all duration-300 ease-out animate-bounce">
          <div className="bg-white border-4 border-warm-pink-300 rounded-2xl shadow-2xl p-5 flex items-center gap-3 max-w-md min-w-[320px]">
            <div className="bg-gradient-to-r from-warm-pink-500 to-warm-orange-500 rounded-full p-3 flex-shrink-0 animate-pulse">
              <Bell className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-lg text-warm-pink-700">Family Check-in</p>
              <p className="text-base text-warm-orange-600 font-medium">{checkInNotification}</p>
            </div>
          </div>
        </div>
      )}

      {showNotificationSettings && (
        <div className="fixed top-20 right-4 w-64 bg-white rounded-xl shadow-2xl border-2 border-warm-pink-100 p-3 z-[9999]">
          <div className="space-y-3">
            <button
              onClick={() => {
                setShowNotifications(true);
                setShowNotificationSettings(false);
              }}
              className="w-full flex items-center justify-between p-3 hover:bg-warm-pink-50 rounded-lg transition text-left"
            >
              <span className="text-sm font-medium text-warm-pink-700">View Notifications</span>
              {pendingRequestsCount > 0 && (
                <span className="bg-warm-orange-500 text-white text-xs rounded-full px-2 py-1 font-bold">
                  {pendingRequestsCount}
                </span>
              )}
            </button>
            <div className="border-t border-warm-pink-100"></div>
            <button
              onClick={toggleNotificationSettings}
              className="w-full flex items-center justify-between p-3 hover:bg-warm-pink-50 rounded-lg transition"
            >
              <div className="flex items-center gap-2">
                {notifyOnCheckIn ? (
                  <Bell className="w-4 h-4 text-warm-pink-600" />
                ) : (
                  <BellOff className="w-4 h-4 text-warm-pink-400" />
                )}
                <span className="text-sm font-medium text-warm-pink-700">Check-in Alerts</span>
              </div>
              <div
                className={`w-11 h-6 rounded-full transition-colors ${
                  notifyOnCheckIn ? 'bg-warm-pink-500' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform mt-0.5 ${
                    notifyOnCheckIn ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                ></div>
              </div>
            </button>
            <p className="text-xs text-warm-orange-600 px-3">
              Get notified when family members check in
            </p>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto p-4 py-8 relative z-10">
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-6 mb-6 border-2 border-warm-pink-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {family.image_url ? (
                <img
                  src={family.image_url}
                  alt={family.name}
                  className="w-16 h-16 rounded-xl object-cover border-2 border-warm-pink-200"
                />
              ) : (
                <div className="text-5xl">{family.icon}</div>
              )}
              <div>
                <h1 className="text-2xl font-bold text-warm-pink-700">{family.name}</h1>
                <p className="text-sm text-warm-orange-600">
                  {members.length} {members.length === 1 ? 'member' : 'members'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  onClick={() => setShowNotificationSettings(!showNotificationSettings)}
                  className="p-2 text-warm-pink-600 hover:bg-warm-pink-50 rounded-xl transition relative"
                >
                  <Bell className="w-5 h-5" />
                  {pendingRequestsCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-warm-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {pendingRequestsCount}
                    </span>
                  )}
                </button>
              </div>
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 text-warm-pink-600 hover:bg-warm-pink-50 rounded-xl transition"
              >
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={() => signOut()}
                className="p-2 text-warm-pink-600 hover:bg-warm-pink-50 rounded-xl transition"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>

          {showSettings && (
            <div className="pt-4 border-t border-warm-pink-200 space-y-3">
              <div className="flex items-center justify-between bg-warm-pink-50 p-4 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-warm-pink-700">Invite Code</p>
                  <p className="text-2xl font-mono font-bold text-warm-orange-600 tracking-wider">
                    {family.invite_code}
                  </p>
                </div>
                <button
                  onClick={copyInviteCode}
                  className="px-4 py-2 bg-gradient-to-r from-warm-pink-500 to-warm-orange-500 hover:from-warm-pink-600 hover:to-warm-orange-600 text-white rounded-xl transition flex items-center gap-2 shadow-lg"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <button
                onClick={() => setShowInviteModal(true)}
                className="w-full bg-gradient-to-r from-warm-pink-500 via-warm-orange-500 to-warm-blue-500 hover:from-warm-pink-600 hover:via-warm-orange-600 hover:to-warm-blue-600 text-white font-medium py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 shadow-lg"
              >
                <Mail className="w-4 h-4" />
                Send Join Invitation
              </button>
              <button
                onClick={() => setShowFamilySettings(true)}
                className="w-full bg-warm-pink-50 hover:bg-warm-pink-100 text-warm-pink-700 font-medium py-3 px-4 rounded-xl transition flex items-center justify-center gap-2"
              >
                <Settings className="w-4 h-4" />
                Family Settings & Calendar
              </button>
              <button
                onClick={() => setShowSettingsModal(true)}
                className="w-full bg-warm-orange-50 hover:bg-warm-orange-100 text-warm-orange-700 font-medium py-3 px-4 rounded-xl transition flex items-center justify-center gap-2"
              >
                <Settings className="w-4 h-4" />
                Check-In Time Settings
              </button>
            </div>
          )}
        </div>

        <div className="grid gap-4 mb-6">
          {members.map((member) => {
            const todayCheckIn = getTodayCheckIn(member);
            const isCurrentUser = member.user_id === user?.id;

            return (
              <div
                key={member.id}
                className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-md p-6 transition-all hover:shadow-xl border-2 border-warm-pink-100"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <ProfileAvatar
                      fullName={member.profile.full_name}
                      avatarUrl={member.profile.avatar_url}
                      size="md"
                    />
                    <div>
                      <h3 className="text-lg font-semibold text-warm-pink-700">
                        {member.profile.full_name}
                        {isCurrentUser && (
                          <span className="ml-2 text-sm text-warm-orange-500">(You)</span>
                        )}
                      </h3>
                      <p className="text-sm text-warm-orange-600">
                        {todayCheckIn
                          ? `Checked in ${new Date(todayCheckIn.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}`
                          : 'No check-in today'}
                      </p>
                    </div>
                  </div>

                  {todayCheckIn ? (
                    <div className="flex gap-2">
                      {todayCheckIn.moods.map((mood, index) => (
                        <MoodAvatar key={index} mood={mood as Mood} size="sm" />
                      ))}
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-warm-pink-50 flex items-center justify-center border-2 border-warm-pink-200">
                      <span className="text-warm-pink-300 text-2xl">?</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => setShowCheckIn(true)}
          className="w-full bg-gradient-to-r from-warm-pink-500 via-warm-orange-500 to-warm-blue-500 hover:from-warm-pink-600 hover:via-warm-orange-600 hover:to-warm-blue-600 text-white font-semibold py-4 rounded-3xl transition flex items-center justify-center gap-2 shadow-lg"
        >
          <Plus className="w-5 h-5" />
          Check In Now
        </button>
      </div>

      {showCheckIn && (
        <CheckInModal
          familyId={family.id}
          onClose={() => setShowCheckIn(false)}
          onCheckInComplete={() => loadMembers(family.id)}
        />
      )}

      {showSettingsModal && (
        <UserSettings onClose={() => setShowSettingsModal(false)} />
      )}

      {showFamilySettings && (
        <FamilySettings
          family={family}
          onClose={() => setShowFamilySettings(false)}
          onUpdate={() => loadFamilyData()}
        />
      )}

      {showInviteModal && (
        <InviteModal
          family={family}
          onClose={() => setShowInviteModal(false)}
        />
      )}

      {showNotifications && (
        <NotificationsPanel
          onClose={() => setShowNotifications(false)}
          onRequestHandled={() => {
            loadPendingRequests();
            loadFamilyData();
          }}
        />
      )}
    </div>
  );
}
