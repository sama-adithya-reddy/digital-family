import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Users,
  Check,
  X,
  Clock,
  ShieldCheck,
  AlertCircle,
  Share2,
  Trash2,
} from 'lucide-react';

export const ConnectionRequestsPage = () => {
  const { refreshUser } = useAuth();
  const [tab, setTab] = useState('incoming'); // 'incoming', 'sent', 'accepted'
  const [requests, setRequests] = useState({ incoming: [], sent: [], accepted: [] });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');

  const loadRequests = async () => {
    try {
      const res = await api.getConnectionRequests();
      if (res.success) {
        setRequests(res.data);
      }
    } catch (err) {
      console.error('Failed to load requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleRespond = async (requestId, action) => {
    setActionLoading(true);
    setMessage('');
    try {
      const res = await api.respondToConnectionRequest(requestId, action);
      if (res.success) {
        setMessage(res.message);
        await loadRequests();
        await refreshUser();
      }
    } catch (err) {
      alert(err.message || 'Error processing request.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async (requestId) => {
    if (!window.confirm('Cancel this pending connection request?')) return;
    setActionLoading(true);
    try {
      const res = await api.cancelConnectionRequest(requestId);
      if (res.success) {
        setMessage('Request cancelled.');
        await loadRequests();
      }
    } catch (err) {
      alert(err.message || 'Error cancelling request.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-[#FAF7F2]">
        <div className="w-8 h-8 border-4 border-forest-800 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-cream-300 gap-4">
          <div>
            <h1 className="font-serif text-3xl font-extrabold text-forest-950">
              Relationship Connections
            </h1>
            <p className="text-sm text-forest-700">
              Manage your mutual family links and collaborative tree permissions.
            </p>
          </div>

          {/* Tabs */}
          <div className="flex rounded-xl bg-cream-200 p-1 border border-cream-300">
            <button
              onClick={() => setTab('incoming')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                tab === 'incoming'
                  ? 'bg-white text-forest-950 shadow-xs'
                  : 'text-forest-700 hover:text-forest-950'
              }`}
            >
              <span>Incoming</span>
              {requests.incoming.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-amber-600 text-white text-[10px] flex items-center justify-center">
                  {requests.incoming.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setTab('sent')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                tab === 'sent'
                  ? 'bg-white text-forest-950 shadow-xs'
                  : 'text-forest-700 hover:text-forest-950'
              }`}
            >
              <span>Sent</span>
              {requests.sent.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-forest-800 text-white text-[10px] flex items-center justify-center">
                  {requests.sent.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setTab('accepted')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                tab === 'accepted'
                  ? 'bg-white text-forest-950 shadow-xs'
                  : 'text-forest-700 hover:text-forest-950'
              }`}
            >
              <span>Verified ({requests.accepted.length})</span>
            </button>
          </div>
        </div>

        {message && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            {message}
          </div>
        )}

        {/* TAB 1: INCOMING REQUESTS */}
        {tab === 'incoming' && (
          <div className="space-y-4">
            {requests.incoming.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 border border-cream-300 text-center space-y-3">
                <Users className="w-10 h-10 text-forest-400 mx-auto" />
                <h3 className="font-serif font-bold text-lg text-forest-950">
                  No incoming requests
                </h3>
                <p className="text-xs text-forest-600 max-w-sm mx-auto">
                  When a registered relative adds you to their tree, you will be notified here to confirm the relationship mutually.
                </p>
              </div>
            ) : (
              requests.incoming.map((req) => (
                <div
                  key={req.id}
                  className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    {req.requesterUser?.profile?.profilePhoto ? (
                      <img
                        src={req.requesterUser.profile.profilePhoto}
                        alt={req.requesterUser.fullName}
                        className="w-14 h-14 rounded-full object-cover border-2 border-forest-800"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-forest-100 text-forest-900 border-2 border-forest-800 flex items-center justify-center font-bold text-lg">
                        {req.requesterUser.fullName.charAt(0)}
                      </div>
                    )}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif font-bold text-lg text-forest-950">
                          {req.requesterUser.fullName}
                        </h3>
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                          Proposed: {req.proposedRelationship}
                        </span>
                      </div>
                      <p className="text-xs text-forest-600">
                        In tree: <strong>{req.familyTree?.name}</strong>
                      </p>
                      <p className="text-xs text-forest-700 italic">"{req.message}"</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      onClick={() => handleRespond(req.id, 'ACCEPT')}
                      disabled={actionLoading}
                      className="px-4 py-2 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <Check className="w-4 h-4" />
                      <span>Accept Connection</span>
                    </button>
                    <button
                      onClick={() => handleRespond(req.id, 'REJECT')}
                      disabled={actionLoading}
                      className="px-4 py-2 rounded-xl border border-cream-300 text-forest-700 hover:bg-cream-100 text-xs font-medium cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                      <span>Decline</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: SENT REQUESTS */}
        {tab === 'sent' && (
          <div className="space-y-4">
            {requests.sent.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 border border-cream-300 text-center space-y-3">
                <Share2 className="w-10 h-10 text-forest-400 mx-auto" />
                <h3 className="font-serif font-bold text-lg text-forest-950">
                  No pending sent requests
                </h3>
                <p className="text-xs text-forest-600 max-w-sm mx-auto">
                  You have no pending connection requests sent to other members.
                </p>
              </div>
            ) : (
              requests.sent.map((req) => (
                <div
                  key={req.id}
                  className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    {req.targetUser?.profile?.profilePhoto ? (
                      <img
                        src={req.targetUser.profile.profilePhoto}
                        alt={req.targetUser.fullName}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-forest-800 text-white flex items-center justify-center font-bold text-sm">
                        {req.targetUser.fullName.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h3 className="font-serif font-bold text-base text-forest-950">
                        {req.targetUser.fullName}
                      </h3>
                      <p className="text-xs text-forest-600">
                        Proposed Relationship: <strong>{req.proposedRelationship}</strong>
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full mt-1">
                        <Clock className="w-3 h-3 text-amber-600" />
                        Pending Confirmation
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleCancel(req.id)}
                    disabled={actionLoading}
                    className="px-3.5 py-1.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Cancel Request</span>
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: ACCEPTED CONNECTIONS */}
        {tab === 'accepted' && (
          <div className="space-y-4">
            {requests.accepted.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 border border-cream-300 text-center space-y-3">
                <ShieldCheck className="w-10 h-10 text-forest-400 mx-auto" />
                <h3 className="font-serif font-bold text-lg text-forest-950">
                  No verified connections yet
                </h3>
                <p className="text-xs text-forest-600 max-w-sm mx-auto">
                  Once connection requests are confirmed by both sides, they will appear here as verified collaborators.
                </p>
              </div>
            ) : (
              requests.accepted.map((conn) => (
                <div
                  key={conn.id}
                  className="bg-white rounded-3xl p-6 border border-emerald-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 border-2 border-emerald-500 flex items-center justify-center font-bold text-lg">
                      <ShieldCheck className="w-6 h-6 text-emerald-700" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif font-bold text-base text-forest-950">
                          {conn.requesterUser.fullName} & {conn.targetUser.fullName}
                        </h3>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Verified Link
                        </span>
                      </div>
                      <p className="text-xs text-forest-600">
                        Relationship: <strong>{conn.proposedRelationship}</strong> • Tree:{' '}
                        {conn.familyTree?.name}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs text-forest-500 font-medium">
                    Verified on {new Date(conn.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
