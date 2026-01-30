import { User, LogOut, Palette, ChevronDown, Bell, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useState, useRef, useEffect } from 'react';
import { AvatarCreator, CustomAvatar, CartoonAvatar } from './AvatarCreator';
import { NotificationsPanel } from './NotificationsPanel';
import { ProfileAvatar } from './ProfileAvatar';
import { supabase } from '../lib/supabase';

export function NavBar() {
  const { user, profile, signOut } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAvatarCreatorOpen, setIsAvatarCreatorOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [customAvatar, setCustomAvatar] = useState<CustomAvatar | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (user) {
      loadCustomAvatar();
      loadNotificationCount();

      const interval = setInterval(() => {
        loadNotificationCount();
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [user]);

  const loadCustomAvatar = async () => {
    try {
      const { data, error } = await supabase
        .from('custom_avatars')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setCustomAvatar({
          faceShape: data.face_shape,
          skinTone: data.skin_tone,
          eyes: data.eyes,
          eyeColor: data.eye_color,
          mouth: data.mouth,
          hair: data.hair,
          hairColor: data.hair_color,
          accessory: data.accessory,
          clothingColor: data.clothing_color,
        });
      }
    } catch (error) {
      console.error('Error loading custom avatar:', error);
    }
  };

  const loadNotificationCount = async () => {
    if (!user?.email) return;

    try {
      const { count, error } = await supabase
        .from('family_join_requests')
        .select('*', { count: 'exact', head: true })
        .eq('recipient_email', user.email)
        .eq('status', 'pending');

      if (error) throw error;
      setNotificationCount(count || 0);
    } catch (error) {
      console.error('Error loading notification count:', error);
    }
  };

  const saveCustomAvatar = async (avatar: CustomAvatar) => {
    try {
      const { error } = await supabase
        .from('custom_avatars')
        .upsert({
          user_id: user?.id,
          face_shape: avatar.faceShape,
          skin_tone: avatar.skinTone,
          eyes: avatar.eyes,
          eye_color: avatar.eyeColor,
          mouth: avatar.mouth,
          hair: avatar.hair,
          hair_color: avatar.hairColor,
          accessory: avatar.accessory,
          clothing_color: avatar.clothingColor,
        });

      if (error) throw error;
      setCustomAvatar(avatar);
    } catch (error) {
      console.error('Error saving custom avatar:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('Image must be less than 2MB');
      return;
    }

    setIsUploading(true);
    setIsDropdownOpen(false);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/profile.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(fileName, file, {
          upsert: true,
          contentType: file.type,
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('profile-images')
        .getPublicUrl(fileName);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id);

      if (updateError) throw updateError;

      window.location.reload();
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <>
    <nav className="bg-white/90 backdrop-blur-sm shadow-sm border-b-2 border-warm-pink-100 relative z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-4 ml-auto relative">
            {user ? (
              <>
                <button
                  onClick={() => setIsNotificationsOpen(true)}
                  className="relative p-2 text-warm-pink-600 hover:text-warm-pink-700 hover:bg-warm-pink-50 rounded-xl transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {notificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-warm-orange-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {notificationCount > 9 ? '9+' : notificationCount}
                    </span>
                  )}
                </button>

                <div className="relative" ref={dropdownRef}>
                  <div className="flex items-center gap-2 text-sm">
                    {profile?.avatar_url ? (
                      <ProfileAvatar
                        fullName={profile.full_name}
                        avatarUrl={profile.avatar_url}
                        size="sm"
                      />
                    ) : customAvatar ? (
                      <div className="w-8 h-8">
                        <CartoonAvatar avatar={customAvatar} size={32} />
                      </div>
                    ) : (
                      <User className="w-4 h-4 text-warm-pink-600" />
                    )}
                    <button
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="flex items-center gap-1 text-warm-pink-700 hover:text-warm-pink-800 transition-colors cursor-pointer"
                    >
                      {profile?.full_name ? profile.full_name.split(' ')[0] : user.email?.split('@')[0]}
                      <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                    <span className="text-warm-blue-600 font-medium">Signed In</span>
                  </div>

                  {isDropdownOpen && (
                    <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border-2 border-warm-pink-100 py-2 z-[100]">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-warm-pink-700 hover:bg-warm-pink-50 transition-colors text-left disabled:opacity-50"
                      >
                        <Upload className="w-4 h-4" />
                        {isUploading ? 'Uploading...' : 'Upload Profile Picture'}
                      </button>
                      <button
                        onClick={() => {
                          setIsDropdownOpen(false);
                          setIsAvatarCreatorOpen(true);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-warm-pink-700 hover:bg-warm-pink-50 transition-colors text-left"
                      >
                        <Palette className="w-4 h-4" />
                        Create Custom Avatar
                      </button>
                      <div className="border-t border-warm-pink-100 my-1"></div>
                      <button
                        onClick={() => {
                          setIsDropdownOpen(false);
                          handleSignOut();
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-warm-pink-700 hover:bg-warm-pink-50 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 text-sm text-warm-orange-600">
                <span>Not Signed In</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>

    <AvatarCreator
      isOpen={isAvatarCreatorOpen}
      onClose={() => setIsAvatarCreatorOpen(false)}
      onSave={saveCustomAvatar}
      currentAvatar={customAvatar || undefined}
    />

    {isNotificationsOpen && (
      <NotificationsPanel
        onClose={() => setIsNotificationsOpen(false)}
        onRequestHandled={() => loadNotificationCount()}
      />
    )}
    </>
  );
}
