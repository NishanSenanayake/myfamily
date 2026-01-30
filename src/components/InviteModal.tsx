import { useState } from 'react';
import { X, Mail, Send } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Family } from '../types';

interface InviteModalProps {
  family: Family;
  onClose: () => void;
}

export function InviteModal({ family, onClose }: InviteModalProps) {
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      const trimmedEmail = email.trim().toLowerCase();

      if (trimmedEmail === user.email?.toLowerCase()) {
        throw new Error("You can't invite yourself");
      }

      const { data: existingRequest } = await supabase
        .from('family_join_requests')
        .select('id, status')
        .eq('family_id', family.id)
        .eq('recipient_email', trimmedEmail)
        .maybeSingle();

      if (existingRequest) {
        if (existingRequest.status === 'pending') {
          throw new Error('An invitation has already been sent to this email');
        } else if (existingRequest.status === 'accepted') {
          throw new Error('This user is already a member of your family');
        }
      }

      const { data: recipientProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', trimmedEmail)
        .maybeSingle();

      if (recipientProfile) {
        const { data: existingMember } = await supabase
          .from('family_members')
          .select('id')
          .eq('family_id', family.id)
          .eq('user_id', recipientProfile.id)
          .maybeSingle();

        if (existingMember) {
          throw new Error('This user is already a member of your family');
        }
      }

      const { error: insertError } = await supabase
        .from('family_join_requests')
        .insert({
          family_id: family.id,
          sender_id: user.id,
          recipient_email: trimmedEmail,
          status: 'pending',
        });

      if (insertError) throw insertError;

      setSuccess(true);
      setEmail('');
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send invitation');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Invite to Family</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="mb-6">
          <p className="text-gray-600 text-sm">
            Send an invitation to join <span className="font-semibold">{family.name}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Mail className="w-4 h-4" />
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="friend@example.com"
              required
            />
            <p className="mt-2 text-sm text-gray-500">
              They'll receive a notification to join your family
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
              Invitation sent successfully!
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
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Sending...' : 'Send Invite'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
