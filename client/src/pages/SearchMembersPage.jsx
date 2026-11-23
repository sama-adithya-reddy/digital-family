import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Modal } from '../components/common/Modal';
import {
  Search,
  Users,
  ShieldCheck,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export const SearchMembersPage = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [myTrees, setMyTrees] = useState([]);

  // Connection Request Modal
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [selectedTargetUser, setSelectedTargetUser] = useState(null);
  const [selectedTreeId, setSelectedTreeId] = useState('');
  const [proposedRelationship, setProposedRelationship] = useState('Cousin');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    // Pre-load user trees for connection requests
    api.getMyTrees().then((res) => {
      if (res.success && res.data) {
        setMyTrees(res.data);
        if (res.data[0]) setSelectedTreeId(res.data[0].id);
      }
    });
  }, []);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!query.trim() || query.trim().length < 2) return;
    setLoading(true);
    setError('');
    setSuccessMessage('');
    try {
      const res = await api.searchMembers(query.trim());
      if (res.success) {
        setResults(res.data || []);
      }
    } catch (err) {
      setError(err.message || 'Search failed.');
    } finally {
      setLoading(false);
    }
  };

  const openRequestModal = (user) => {
    setSelectedTargetUser(user);
    setMessage(`Hi ${user.fullName}, I'd love to connect our family trees on Digital Family!`);
    setRequestModalOpen(true);
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    if (!selectedTreeId || !selectedTargetUser) return;
    setSending(true);
    setError('');
    try {
      const res = await api.sendConnectionRequest({
        targetUserId: selectedTargetUser.id,
        familyTreeId: selectedTreeId,
        proposedRelationship,
        message,
      });
      if (res.success) {
        setRequestModalOpen(false);
        setSuccessMessage(`Connection request sent to ${selectedTargetUser.fullName}!`);
        // Refresh search results to update status
        handleSearch();
      }
    } catch (err) {
      alert(err.message || 'Failed to send request.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2 pb-4 border-b border-cream-300">
          <span className="text-xs font-bold uppercase tracking-widest text-forest-600">
            Generational Discovery
          </span>
          <h1 className="font-serif text-3xl font-extrabold text-forest-950">
            Find Registered Family Members
          </h1>
          <p className="text-sm text-forest-700">
            Search for relatives across our community. When you request a connection, they can review and verify your mutual lineage.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by relative name or phone number..."
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-cream-300 bg-white text-sm text-forest-950 placeholder:text-forest-400 focus:outline-hidden focus:ring-2 focus:ring-forest-800 shadow-sm"
            />
            <Search className="w-5 h-5 text-forest-400 absolute left-3.5 top-3.5" />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3.5 rounded-2xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Search</span>
              </>
            )}
          </button>
        </form>

        {successMessage && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Privacy Assurance Banner */}
        <div className="p-4 rounded-2xl bg-cream-100 border border-cream-300 flex items-center gap-3 text-xs text-forest-800">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
          <span>
            <strong>Privacy Protected:</strong> Phone numbers are masked (e.g. +12****90) to protect private contact information. Relationship requests require mutual approval.
          </span>
        </div>

        {/* Results */}
        <div className="space-y-4 pt-2">
          {results.length > 0 ? (
            results.map((usr) => (
              <div
                key={usr.id}
                className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5 hover:border-forest-400 transition-all"
              >
                <div className="flex items-center gap-4">
                  {usr.profilePhoto ? (
                    <img
                      src={usr.profilePhoto}
                      alt={usr.fullName}
                      className="w-14 h-14 rounded-full object-cover border-2 border-forest-800"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-forest-100 text-forest-900 border-2 border-forest-800 flex items-center justify-center font-bold text-lg">
                      {usr.fullName.charAt(0)}
                    </div>
                  )}
                  <div className="space-y-1">
                    <h3 className="font-serif font-bold text-lg text-forest-950">
                      {usr.fullName}
                    </h3>
                    <p className="text-xs text-forest-600">
                      Protected Phone: <strong>{usr.maskedPhone}</strong> • {usr.treeCount || 0} Trees
                    </p>
                    {usr.bio && (
                      <p className="text-xs text-forest-700 italic max-w-md">"{usr.bio}"</p>
                    )}
                  </div>
                </div>

                <div className="shrink-0">
                  {usr.connectionStatus === 'ACCEPTED' ? (
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      Connected Relative
                    </span>
                  ) : usr.connectionStatus === 'PENDING' ? (
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                      <Clock className="w-4 h-4 text-amber-600" />
                      Request Pending
                    </span>
                  ) : (
                    <button
                      onClick={() => openRequestModal(usr)}
                      className="px-5 py-2.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Request Connection</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : query && !loading ? (
            <div className="bg-white rounded-3xl p-10 border border-cream-300 text-center space-y-2">
              <Users className="w-10 h-10 text-forest-400 mx-auto" />
              <p className="text-sm font-bold text-forest-950">
                No registered accounts found matching "{query}"
              </p>
              <p className="text-xs text-forest-600">
                You can add them directly to your family tree as an unverified/historical record anytime.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-10 border border-cream-300 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-gold-500 mx-auto" />
              <p className="text-sm font-semibold text-forest-950">
                Type a name (e.g. "Clara" or "Julian") to discover family members.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* SEND REQUEST MODAL */}
      <Modal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        title={`Connect with ${selectedTargetUser?.fullName || 'Family Member'}`}
      >
        <form onSubmit={handleSendRequest} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1">
              Select Family Tree
            </label>
            <select
              value={selectedTreeId}
              onChange={(e) => setSelectedTreeId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
            >
              {myTrees.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1">
              Proposed Relationship
            </label>
            <select
              value={proposedRelationship}
              onChange={(e) => setProposedRelationship(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
            >
              <option value="Brother">Brother</option>
              <option value="Sister">Sister</option>
              <option value="Cousin">Cousin</option>
              <option value="Father">Father</option>
              <option value="Mother">Mother</option>
              <option value="Spouse">Spouse</option>
              <option value="Son">Son</option>
              <option value="Daughter">Daughter</option>
              <option value="Uncle">Uncle</option>
              <option value="Aunt">Aunt</option>
              <option value="Other Relative">Other Relative</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1">
              Personal Note
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-cream-300 text-xs bg-cream-50/40 text-forest-950 focus:ring-2 focus:ring-forest-800 focus:outline-hidden resize-none"
            />
          </div>

          <p className="text-[11px] text-forest-600">
            A notification will be sent to this user. When accepted, your relationship is verified mutually.
          </p>

          <div className="flex justify-end gap-3 pt-2 border-t border-cream-200">
            <button
              type="button"
              onClick={() => setRequestModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-cream-300 text-xs font-semibold text-forest-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending}
              className="px-5 py-2 rounded-xl bg-forest-900 text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-60"
            >
              {sending ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
