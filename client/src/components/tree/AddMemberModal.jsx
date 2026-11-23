import React, { useState } from 'react';
import { api } from '../../services/api';
import { Modal } from '../common/Modal';
import {
  User,
  Search,
  Plus,
  ShieldCheck,
  Check,
  Calendar,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export const AddMemberModal = ({
  isOpen,
  onClose,
  treeId,
  currentMembers = [],
  initialRelatedMemberId = null,
  onMemberAdded,
}) => {
  const [activeTab, setActiveTab] = useState('create'); // 'create' or 'search'

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [relationshipType, setRelationshipType] = useState('Son');
  const [relatedToMemberId, setRelatedToMemberId] = useState(initialRelatedMemberId || currentMembers[0]?.id || '');
  const [gender, setGender] = useState('MALE');
  const [livingStatus, setLivingStatus] = useState('LIVING');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [biography, setBiography] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');

  // Search registered users state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle Search Registered Accounts
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim() || searchQuery.trim().length < 2) return;
    setSearching(true);
    setError('');
    try {
      const res = await api.searchMembers(searchQuery.trim());
      if (res.success) {
        setSearchResults(res.data || []);
      }
    } catch (err) {
      setError(err.message || 'Search failed.');
    } finally {
      setSearching(false);
    }
  };

  // Select an existing registered user to add
  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setFullName(user.fullName);
    if (user.profilePhoto) setProfilePhoto(user.profilePhoto);
    setActiveTab('create'); // Switch back to complete relationship details
  };

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        fullName: fullName.trim(),
        relationshipType,
        relatedToMemberId: relatedToMemberId || null,
        gender,
        livingStatus,
        dateOfBirth: dateOfBirth || null,
        biography: biography?.trim() || null,
        profilePhoto: profilePhoto?.trim() || null,
        linkedUserId: selectedUser ? selectedUser.id : null,
      };

      const res = await api.addFamilyMember(treeId, payload);
      if (res.success) {
        // If an existing user was linked, also create a connection request
        if (selectedUser) {
          try {
            await api.sendConnectionRequest({
              targetUserId: selectedUser.id,
              familyTreeId: treeId,
              memberId: res.data.id,
              proposedRelationship: relationshipType,
              message: `I added you as my ${relationshipType} in our family tree. Confirm our connection to verify!`,
            });
          } catch (reqErr) {
            console.warn('Connection request dispatch notice:', reqErr.message);
          }
        }

        onMemberAdded();
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to add family member.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Family Member" maxWidth="max-w-xl">
      <div className="space-y-5">
        {/* Tab Switcher */}
        <div className="flex rounded-xl bg-cream-100 p-1 border border-cream-200">
          <button
            type="button"
            onClick={() => setActiveTab('create')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'create'
                ? 'bg-white text-forest-950 shadow-xs'
                : 'text-forest-700 hover:text-forest-950'
            }`}
          >
            Create Family Member
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('search')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'search'
                ? 'bg-white text-forest-950 shadow-xs'
                : 'text-forest-700 hover:text-forest-950'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search Registered Account First</span>
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* TAB: SEARCH REGISTERED ACCOUNTS */}
        {activeTab === 'search' && (
          <div className="space-y-4">
            <p className="text-xs text-forest-700">
              Search for relatives who have already registered on Digital Family. When linked, they will receive a mutual connection request!
            </p>

            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or phone..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
              <button
                type="submit"
                disabled={searching}
                className="px-4 py-2.5 rounded-xl bg-forest-900 text-white text-xs font-semibold hover:bg-forest-800 disabled:opacity-60 flex items-center gap-1.5"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search</span>
              </button>
            </form>

            <div className="max-h-60 overflow-y-auto space-y-2 pt-2">
              {searching ? (
                <p className="text-xs text-forest-600 text-center py-4">Searching database...</p>
              ) : searchResults.length === 0 && searchQuery ? (
                <div className="p-4 rounded-xl bg-cream-50 text-center text-xs text-forest-600">
                  No registered accounts matched "{searchQuery}". You can switch to "Create Family Member" to add them as an unverified/historic record.
                </div>
              ) : (
                searchResults.map((usr) => (
                  <div
                    key={usr.id}
                    className="p-3 rounded-xl border border-cream-200 bg-white hover:bg-forest-50/60 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {usr.profilePhoto ? (
                        <img
                          src={usr.profilePhoto}
                          alt={usr.fullName}
                          className="w-9 h-9 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-forest-800 text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {usr.fullName.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-forest-950 truncate">{usr.fullName}</p>
                        <p className="text-[10px] text-forest-600">Phone: {usr.maskedPhone}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectUser(usr)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 text-xs font-semibold shrink-0"
                    >
                      Select & Link
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB: CREATE FORM */}
        {activeTab === 'create' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {selectedUser && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-emerald-800 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Linking to registered user: {selectedUser.fullName}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="text-emerald-700 underline text-[11px]"
                >
                  Clear link
                </button>
              </div>
            )}

            {/* Relationship & Reference Member */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1">
                  Relationship *
                </label>
                <select
                  value={relationshipType}
                  onChange={(e) => setRelationshipType(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                >
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Brother">Brother</option>
                  <option value="Sister">Sister</option>
                  <option value="Spouse">Spouse (Husband/Wife)</option>
                  <option value="Son">Son</option>
                  <option value="Daughter">Daughter</option>
                  <option value="Grandfather">Grandfather</option>
                  <option value="Grandmother">Grandmother</option>
                  <option value="Uncle">Uncle</option>
                  <option value="Aunt">Aunt</option>
                  <option value="Cousin">Cousin</option>
                  <option value="Other">Other Relative</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1">
                  Relative Of (Anchor Node) *
                </label>
                <select
                  value={relatedToMemberId}
                  onChange={(e) => setRelatedToMemberId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                >
                  {currentMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} (Gen {m.generation})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Full Name & Gender */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Margaret Vance"
                  className="w-full px-3 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other / Prefer not to specify</option>
                </select>
              </div>
            </div>

            {/* Living Status & Date of Birth */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1">
                  Living Status
                </label>
                <select
                  value={livingStatus}
                  onChange={(e) => setLivingStatus(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                >
                  <option value="LIVING">Living</option>
                  <option value="DECEASED">Deceased (Ancestor)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1">
                  Date or Year of Birth
                </label>
                <input
                  type="text"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  placeholder="e.g. 1962 or 1962-01-25"
                  className="w-full px-3 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Profile Photo URL */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1">
                Profile Photo URL (Optional)
              </label>
              <input
                type="url"
                value={profilePhoto}
                onChange={(e) => setProfilePhoto(e.target.value)}
                placeholder="https://... (or leave empty for default avatar)"
                className="w-full px-3 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
            </div>

            {/* Biography */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1">
                Biography / Heritage Story (Optional)
              </label>
              <textarea
                rows={2}
                value={biography}
                onChange={(e) => setBiography(e.target.value)}
                placeholder="Share a short memory, profession, or personality note..."
                className="w-full px-3 py-2 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-cream-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-cream-300 text-xs font-semibold text-forest-800 hover:bg-cream-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold shadow-md disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Adding...' : 'Add to Tree'}
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};
