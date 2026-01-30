import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { CloudShapes, FloatingHearts, FloatingStars, FamilyIllustration } from './DecorativeElements';
import { Plus, UserPlus, Upload, X } from 'lucide-react';

interface FamilySetupProps {
  onFamilyCreated: () => void;
}

const FAMILY_ICONS = ['👨‍👩‍👧‍👦', '👪', '🏠', '❤️', '🌟', '🌈', '🎉', '🌺', '🌻', '🌸', '🦋', '🐝'];

export function FamilySetup({ onFamilyCreated }: FamilySetupProps) {
  const [mode, setMode] = useState<'choose' | 'create' | 'join'>('choose');
  const [familyName, setFamilyName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('👨‍👩‍👧‍👦');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  function generateInviteCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image must be less than 5MB');
        return;
      }

      if (!file.type.startsWith('image/')) {
        setError('File must be an image');
        return;
      }

      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  }

  function clearImage() {
    setSelectedImage(null);
    setImagePreview(null);
  }

  async function handleCreateFamily(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    setError('');
    setLoading(true);

    try {
      const code = generateInviteCode();
      let imageUrl: string | null = null;

      if (selectedImage) {
        const fileExt = selectedImage.name.split('.').pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('family-images')
          .upload(filePath, selectedImage, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('family-images')
          .getPublicUrl(filePath);

        imageUrl = urlData.publicUrl;
      }

      const { data: family, error: familyError } = await supabase
        .from('families')
        .insert({
          name: familyName,
          icon: selectedIcon,
          image_url: imageUrl,
          invite_code: code,
          created_by: user.id,
        })
        .select()
        .single();

      if (familyError) throw familyError;

      const { error: memberError } = await supabase
        .from('family_members')
        .insert({
          family_id: family.id,
          user_id: user.id,
        });

      if (memberError) throw memberError;

      onFamilyCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create family');
    } finally {
      setLoading(false);
    }
  }

  async function handleJoinFamily(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    setError('');
    setLoading(true);

    try {
      const { data: familyId, error: lookupError } = await supabase
        .rpc('lookup_family_by_invite_code', { code: inviteCode.toUpperCase() });

      if (lookupError) throw lookupError;
      if (!familyId) throw new Error('Invalid invite code');

      const { error: memberError } = await supabase
        .from('family_members')
        .insert({
          family_id: familyId,
          user_id: user.id,
        });

      if (memberError) {
        if (memberError.message.includes('duplicate')) {
          throw new Error('You are already a member of this family');
        }
        throw memberError;
      }

      onFamilyCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join family');
    } finally {
      setLoading(false);
    }
  }

  if (mode === 'choose') {
    return (
      <div className="min-h-screen bg-warm-gradient flex items-center justify-center p-4 relative overflow-hidden">
        <CloudShapes />
        <FloatingHearts />
        <FloatingStars />

        <div className="max-w-6xl w-full grid md:grid-cols-2 gap-8 items-center z-10">
          <div className="hidden md:block">
            <FamilyIllustration />
            <h2 className="text-3xl font-bold text-center mt-6 text-warm-pink-700">
              Start Your Family Journey
            </h2>
            <p className="text-center mt-2 text-warm-orange-600 text-lg">
              Connect with those who matter most
            </p>
          </div>

          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 w-full">
            <div className="flex items-center justify-center mb-6">
              <svg className="w-16 h-16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="warm-gradient-users" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f78bb8" />
                    <stop offset="50%" stopColor="#ff9654" />
                    <stop offset="100%" stopColor="#7dd3fc" />
                  </linearGradient>
                </defs>
                <path
                  d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
                  stroke="url(#warm-gradient-users)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h1 className="text-4xl font-bold text-center bg-gradient-to-r from-warm-pink-600 via-warm-orange-500 to-warm-blue-500 bg-clip-text text-transparent mb-2">
              Family Setup
            </h1>
            <p className="text-center text-warm-orange-700 font-medium mb-8">
              Create a new family or join an existing one
            </p>

            <div className="space-y-4">
              <button
                onClick={() => setMode('create')}
                className="w-full bg-gradient-to-r from-warm-pink-500 via-warm-orange-500 to-warm-blue-500 hover:from-warm-pink-600 hover:via-warm-orange-600 hover:to-warm-blue-600 text-white font-semibold py-4 rounded-xl transition flex items-center justify-center gap-2 shadow-lg"
              >
                <Plus className="w-5 h-5" />
                Create Family
              </button>

              <button
                onClick={() => setMode('join')}
                className="w-full bg-warm-pink-50 hover:bg-warm-pink-100 text-warm-pink-700 font-semibold py-4 rounded-xl transition flex items-center justify-center gap-2 border-2 border-warm-pink-200"
              >
                <UserPlus className="w-5 h-5" />
                Join Family
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'create') {
    return (
      <div className="min-h-screen bg-warm-gradient flex items-center justify-center p-4 relative overflow-hidden">
        <CloudShapes />
        <FloatingHearts />
        <FloatingStars />

        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 w-full max-w-md z-10">
          <h2 className="text-3xl font-bold text-warm-pink-700 mb-6">Create Family</h2>

          <form onSubmit={handleCreateFamily} className="space-y-4">
            <div>
              <label htmlFor="familyName" className="block text-sm font-medium text-warm-pink-700 mb-1">
                Family Name
              </label>
              <input
                id="familyName"
                type="text"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                className="w-full px-4 py-3 border-2 border-warm-pink-200 rounded-xl focus:ring-2 focus:ring-warm-orange-400 focus:border-warm-orange-400 outline-none transition"
                placeholder="e.g., The Smiths"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-warm-pink-700 mb-2">
                Family Image (Optional)
              </label>
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Family preview"
                    className="w-full h-48 object-cover rounded-xl border-2 border-warm-pink-200"
                  />
                  <button
                    type="button"
                    onClick={clearImage}
                    className="absolute top-2 right-2 p-2 bg-warm-orange-500 hover:bg-warm-orange-600 text-white rounded-full transition shadow-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-warm-pink-200 rounded-xl cursor-pointer hover:bg-warm-pink-50 transition">
                  <Upload className="w-8 h-8 text-warm-pink-400 mb-2" />
                  <span className="text-sm text-warm-orange-600">Click to upload image</span>
                  <span className="text-xs text-warm-pink-400 mt-1">Max 5MB</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-warm-pink-700 mb-2">
                Or Choose an Icon
              </label>
              <div className="grid grid-cols-6 gap-2">
                {FAMILY_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setSelectedIcon(icon)}
                    className={`text-3xl p-3 rounded-xl transition ${
                      selectedIcon === icon && !imagePreview
                        ? 'bg-warm-pink-100 ring-2 ring-warm-orange-400'
                        : 'bg-warm-pink-50 hover:bg-warm-pink-100'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
              <p className="text-xs text-warm-orange-600 mt-2">
                {imagePreview ? 'Uploaded image will be used instead of icon' : 'Select an icon as fallback'}
              </p>
            </div>

            {error && (
              <div className="bg-warm-pink-50 border-2 border-warm-pink-300 text-warm-pink-800 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setMode('choose')}
                className="flex-1 bg-warm-pink-50 hover:bg-warm-pink-100 text-warm-pink-700 font-semibold py-3 rounded-xl transition border-2 border-warm-pink-200"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-warm-pink-500 via-warm-orange-500 to-warm-blue-500 hover:from-warm-pink-600 hover:via-warm-orange-600 hover:to-warm-blue-600 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50 shadow-lg"
              >
                {loading ? 'Creating...' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-gradient flex items-center justify-center p-4 relative overflow-hidden">
      <CloudShapes />
      <FloatingHearts />
      <FloatingStars />

      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 w-full max-w-md z-10">
        <h2 className="text-3xl font-bold text-warm-pink-700 mb-6">Join Family</h2>

        <form onSubmit={handleJoinFamily} className="space-y-4">
          <div>
            <label htmlFor="inviteCode" className="block text-sm font-medium text-warm-pink-700 mb-1">
              Invite Code
            </label>
            <input
              id="inviteCode"
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 border-2 border-warm-pink-200 rounded-xl focus:ring-2 focus:ring-warm-orange-400 focus:border-warm-orange-400 outline-none transition text-center text-2xl font-mono tracking-wider"
              placeholder="ABC123"
              required
              maxLength={6}
            />
          </div>

          {error && (
            <div className="bg-warm-pink-50 border-2 border-warm-pink-300 text-warm-pink-800 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setMode('choose')}
              className="flex-1 bg-warm-pink-50 hover:bg-warm-pink-100 text-warm-pink-700 font-semibold py-3 rounded-xl transition border-2 border-warm-pink-200"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-warm-pink-500 via-warm-orange-500 to-warm-blue-500 hover:from-warm-pink-600 hover:via-warm-orange-600 hover:to-warm-blue-600 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50 shadow-lg"
            >
              {loading ? 'Joining...' : 'Join'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
