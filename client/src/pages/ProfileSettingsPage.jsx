import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Shield,
  Phone,
  Mail,
  Calendar,
  Save,
  Trash2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

export const ProfileSettingsPage = () => {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [privacyLevel, setPrivacyLevel] = useState('FAMILY_ONLY');

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setBio(user.profile?.bio || '');
      setDateOfBirth(user.profile?.dateOfBirth || '');
      setProfilePhoto(user.profile?.profilePhoto || '');
      setPrivacyLevel(user.profile?.privacyLevel || 'FAMILY_ONLY');
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedSuccess(false);
    try {
      const res = await api.updateProfile({
        fullName,
        bio,
        dateOfBirth,
        profilePhoto,
        privacyLevel,
      });
      if (res.success) {
        setSavedSuccess(true);
        await refreshUser();
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmation = window.prompt(
      'Are you sure you want to permanently delete your account and all associated tree records? Type "DELETE" to confirm.'
    );
    if (confirmation !== 'DELETE') return;

    try {
      await api.deleteAccount();
      logout();
      navigate('/');
      alert('Your account has been permanently deleted.');
    } catch (err) {
      alert(err.message || 'Error deleting account.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="space-y-1 pb-4 border-b border-cream-300">
          <h1 className="font-serif text-3xl font-extrabold text-forest-950">
            Profile & Privacy Settings
          </h1>
          <p className="text-sm text-forest-700">
            Control your visible identity, privacy tiers, and account security.
          </p>
        </div>

        {savedSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Profile information updated successfully!</span>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-sm space-y-6">
          {/* Avatar & Photo URL */}
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-cream-200">
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt={fullName}
                className="w-20 h-20 rounded-full object-cover border-2 border-forest-800 shadow-md"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-forest-100 text-forest-900 border-2 border-forest-800 flex items-center justify-center font-bold text-2xl shadow-md">
                {fullName?.charAt(0) || <User className="w-10 h-10" />}
              </div>
            )}
            <div className="flex-1 w-full space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800">
                Profile Photo URL
              </label>
              <input
                type="url"
                value={profilePhoto}
                onChange={(e) => setProfilePhoto(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Full Name & DOB */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                Date of Birth
              </label>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Contact Details (Readonly & Privacy Badged) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                Phone Number (Verified)
              </label>
              <div className="px-4 py-2.5 rounded-xl border border-cream-200 bg-cream-50 text-xs text-forest-700 font-mono">
                {user?.phone}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                Email Address
              </label>
              <div className="px-4 py-2.5 rounded-xl border border-cream-200 bg-cream-50 text-xs text-forest-700">
                {user?.email}
              </div>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
              Personal Bio / Family Role
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A few words about your branch in the family..."
              className="w-full px-4 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden resize-none"
            />
          </div>

          {/* Privacy Level */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
              Profile Privacy Level
            </label>
            <select
              value={privacyLevel}
              onChange={(e) => setPrivacyLevel(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
            >
              <option value="PRIVATE">Private (Only visible to verified tree collaborators)</option>
              <option value="FAMILY_ONLY">Family Only (Visible to relatives in your trees)</option>
              <option value="PUBLIC">Public (Discoverable by family name search)</option>
            </select>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>

        {/* Danger Zone: Account Deletion */}
        <div className="bg-red-50/60 rounded-3xl p-6 sm:p-8 border border-red-200 space-y-4">
          <div className="flex items-center gap-2 text-red-900 font-bold text-base">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <span>Danger Zone</span>
          </div>
          <p className="text-xs text-red-800 leading-relaxed">
            Deleting your account will permanently remove your profile, personal identification, and unbind your identity from all shared family trees. This action cannot be reversed.
          </p>
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete My Account Permanently</span>
          </button>
        </div>
      </div>
    </div>
  );
};
