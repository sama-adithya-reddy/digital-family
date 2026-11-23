import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Modal } from '../components/common/Modal';
import { VerificationBadge } from '../components/common/Badge';
import {
  GitFork,
  Users,
  Search,
  Bell,
  Plus,
  ArrowRight,
  ShieldCheck,
  Check,
  X,
  Clock,
  Layers,
  Heart,
  Calendar,
  Share2,
} from 'lucide-react';

export const DashboardPage = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [trees, setTrees] = useState([]);
  const [requests, setRequests] = useState({ incoming: [], sent: [], accepted: [] });
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create Tree Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [treeName, setTreeName] = useState('');
  const [treeDesc, setTreeDesc] = useState('');
  const [creating, setCreating] = useState(false);

  const loadDashboardData = async () => {
    try {
      const [treesRes, reqsRes, notifsRes] = await Promise.all([
        api.getMyTrees(),
        api.getConnectionRequests(),
        api.getNotifications(),
      ]);

      if (treesRes.success) setTrees(treesRes.data || []);
      if (reqsRes.success) setRequests(reqsRes.data || { incoming: [], sent: [], accepted: [] });
      if (notifsRes.success) setNotifications(notifsRes.data.notifications || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleCreateTree = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.createTree({
        name: treeName.trim(),
        description: treeDesc.trim(),
      });
      if (res.success) {
        setCreateModalOpen(false);
        setTreeName('');
        setTreeDesc('');
        await loadDashboardData();
        // Redirect directly to the newly created tree
        if (res.data?.tree?.id) {
          navigate(`/tree/${res.data.tree.id}`);
        }
      }
    } catch (err) {
      alert(err.message || 'Failed to create tree.');
    } finally {
      setCreating(false);
    }
  };

  const handleRespondRequest = async (requestId, action) => {
    try {
      await api.respondToConnectionRequest(requestId, action);
      await loadDashboardData();
      await refreshUser();
    } catch (err) {
      alert(err.message || 'Error processing request.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-[#FAF7F2]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-forest-800">Gathering your family story...</p>
        </div>
      </div>
    );
  }

  const primaryTree = trees[0] || null;

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-24 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome Greeting Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-cream-300 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-600">
              Personal Heritage Dashboard
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-forest-950">
              Welcome back, {user?.fullName || 'Family Member'}.
            </h1>
            <p className="text-sm sm:text-base text-forest-800/80 max-w-xl">
              "Your family is more than names. It's a story that connects generations."
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {primaryTree ? (
              <Link
                to={`/tree/${primaryTree.id}`}
                className="px-5 py-3 rounded-xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-sm shadow-md transition-all flex items-center gap-2"
              >
                <GitFork className="w-4 h-4" />
                <span>Open Family Tree</span>
              </Link>
            ) : (
              <button
                onClick={() => setCreateModalOpen(true)}
                className="px-5 py-3 rounded-xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create My Family Tree</span>
              </button>
            )}

            <Link
              to="/search"
              className="px-4 py-3 rounded-xl border border-cream-300 hover:border-forest-700 bg-cream-50 text-forest-900 font-semibold text-sm transition-all flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Search Relatives</span>
            </Link>
          </div>
        </div>

        {/* EMPTY STATE: When user has no family trees */}
        {!primaryTree ? (
          <div className="bg-white rounded-3xl p-10 sm:p-16 border-2 border-dashed border-cream-400 text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-forest-100 text-forest-900 flex items-center justify-center mx-auto shadow-sm">
              <GitFork className="w-8 h-8 rotate-180" />
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest-950">
                Your family story starts here.
              </h2>
              <p className="text-sm text-forest-700 leading-relaxed">
                Start with yourself and gradually bring your family together. Build branches, connect living relatives, and preserve treasured heritage.
              </p>
            </div>
            <button
              onClick={() => setCreateModalOpen(true)}
              className="px-7 py-3.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-base shadow-lg transition-all inline-flex items-center gap-2.5 cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span>Create My Family Tree</span>
            </button>
          </div>
        ) : (
          /* ACTIVE STATE: Comprehensive Overview */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left 8 Cols: Primary Tree Overview & Recent Activity */}
            <div className="lg:col-span-8 space-y-8">
              {/* Primary Tree Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-cream-200 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-forest-100 text-forest-900 flex items-center justify-center shadow-xs">
                      <GitFork className="w-6 h-6 rotate-180" />
                    </div>
                    <div>
                      <h2 className="font-serif text-2xl font-bold text-forest-950">
                        {primaryTree.name}
                      </h2>
                      <p className="text-xs text-forest-600">{primaryTree.description}</p>
                    </div>
                  </div>

                  <span className="self-start sm:self-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {primaryTree.visibility} Tree
                  </span>
                </div>

                {/* Quick Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 text-center">
                    <span className="block text-2xl font-bold text-forest-950 font-serif">
                      {primaryTree._count?.members || 1}
                    </span>
                    <span className="text-xs text-forest-600 font-medium">Family Members</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 text-center">
                    <span className="block text-2xl font-bold text-forest-950 font-serif">
                      {primaryTree._count?.relationships || 0}
                    </span>
                    <span className="text-xs text-forest-600 font-medium">Verified Links</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 text-center">
                    <span className="block text-2xl font-bold text-forest-950 font-serif">
                      {requests.accepted.length}
                    </span>
                    <span className="text-xs text-forest-600 font-medium">Connected Users</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 text-center">
                    <span className="block text-2xl font-bold text-amber-700 font-serif">
                      {requests.incoming.length}
                    </span>
                    <span className="text-xs text-forest-600 font-medium">Pending Requests</span>
                  </div>
                </div>

                {/* Tree Visual Banner & Action */}
                <div className="p-6 rounded-2xl bg-gradient-to-r from-forest-900 to-forest-800 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1 text-center sm:text-left">
                    <h4 className="font-serif font-bold text-lg text-white">
                      Explore Interactive Tree Canvas
                    </h4>
                    <p className="text-xs text-cream-200/80">
                      Zoom, pan, inspect relationships, and calculate genealogical connection paths.
                    </p>
                  </div>
                  <Link
                    to={`/tree/${primaryTree.id}`}
                    className="px-5 py-2.5 rounded-xl bg-gold-400 hover:bg-gold-500 text-forest-950 font-bold text-xs uppercase tracking-wider shrink-0 transition-all flex items-center gap-1.5 shadow-md"
                  >
                    <span>Launch Tree</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Pending Incoming Connection Requests Section */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-forest-800" />
                    <h3 className="font-serif text-xl font-bold text-forest-950">
                      Incoming Connection Requests
                    </h3>
                  </div>
                  <Link
                    to="/requests"
                    className="text-xs font-semibold text-forest-700 hover:text-forest-950 underline"
                  >
                    View All ({requests.incoming.length})
                  </Link>
                </div>

                {requests.incoming.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-cream-50/70 border border-cream-200 text-center text-xs text-forest-600">
                    No pending incoming requests. Use "Search Relatives" to find family members and invite them to connect!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {requests.incoming.map((req) => (
                      <div
                        key={req.id}
                        className="p-4 rounded-2xl bg-cream-50/80 border border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3">
                          {req.requesterUser?.profile?.profilePhoto ? (
                            <img
                              src={req.requesterUser.profile.profilePhoto}
                              alt={req.requesterUser.fullName}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-forest-800 text-white flex items-center justify-center font-bold text-sm">
                              {req.requesterUser.fullName.charAt(0)}
                            </div>
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-forest-950">
                                {req.requesterUser.fullName}
                              </h4>
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                                as {req.proposedRelationship}
                              </span>
                            </div>
                            <p className="text-xs text-forest-600 italic mt-0.5">
                              "{req.message}"
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleRespondRequest(req.id, 'ACCEPT')}
                            className="px-3.5 py-1.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold flex items-center gap-1 shadow-xs cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Confirm</span>
                          </button>
                          <button
                            onClick={() => handleRespondRequest(req.id, 'REJECT')}
                            className="px-3 py-1.5 rounded-xl border border-cream-300 hover:bg-cream-100 text-forest-700 text-xs font-medium cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Decline</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right 4 Cols: Notifications & Quick Navigation */}
            <div className="lg:col-span-4 space-y-6">
              {/* Quick Actions Card */}
              <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-3">
                <h4 className="font-serif font-bold text-lg text-forest-950">
                  Quick Actions
                </h4>
                <div className="space-y-2">
                  <Link
                    to={`/tree/${primaryTree.id}`}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-cream-50 hover:bg-forest-50 border border-cream-200 text-forest-900 text-xs font-semibold transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <GitFork className="w-4 h-4 text-forest-700" />
                      View Interactive Tree
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-forest-400" />
                  </Link>
                  <Link
                    to="/search"
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-cream-50 hover:bg-forest-50 border border-cream-200 text-forest-900 text-xs font-semibold transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Search className="w-4 h-4 text-forest-700" />
                      Search Registered Relatives
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-forest-400" />
                  </Link>
                  <Link
                    to="/requests"
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-cream-50 hover:bg-forest-50 border border-cream-200 text-forest-900 text-xs font-semibold transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-forest-700" />
                      Manage Connections ({requests.accepted.length})
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-forest-400" />
                  </Link>
                  <button
                    onClick={() => setCreateModalOpen(true)}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-cream-50 hover:bg-forest-50 border border-cream-200 text-forest-900 text-xs font-semibold transition-colors cursor-pointer text-left"
                  >
                    <span className="flex items-center gap-2">
                      <Plus className="w-4 h-4 text-forest-700" />
                      Create Another Tree
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-forest-400" />
                  </button>
                </div>
              </div>

              {/* Notifications Widget */}
              <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-forest-800" />
                    <h4 className="font-serif font-bold text-lg text-forest-950">
                      Recent Alerts
                    </h4>
                  </div>
                  <Link
                    to="/notifications"
                    className="text-xs font-semibold text-forest-700 hover:text-forest-900 underline"
                  >
                    View All
                  </Link>
                </div>

                {notifications.length === 0 ? (
                  <p className="text-xs text-forest-600 text-center py-4">
                    No recent notifications.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {notifications.slice(0, 4).map((n) => (
                      <div
                        key={n.id}
                        className={`p-3 rounded-xl text-xs space-y-1 transition-colors ${
                          n.read ? 'bg-cream-50/50 text-forest-700' : 'bg-amber-50/60 border border-amber-200/60 text-amber-950 font-medium'
                        }`}
                      >
                        <p className="font-bold">{n.title}</p>
                        <p className="text-[11px] opacity-80 leading-relaxed">{n.message}</p>
                        <span className="block text-[10px] opacity-50 pt-1">
                          {new Date(n.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CREATE TREE MODAL */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create a New Family Tree"
      >
        <form onSubmit={handleCreateTree} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
              Family Tree Name
            </label>
            <input
              type="text"
              required
              value={treeName}
              onChange={(e) => setTreeName(e.target.value)}
              placeholder="e.g. The Vance Family Heritage"
              className="w-full px-4 py-3 rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 text-sm bg-cream-50/40 text-forest-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
              Description or Legacy Note (Optional)
            </label>
            <textarea
              rows={3}
              value={treeDesc}
              onChange={(e) => setTreeDesc(e.target.value)}
              placeholder="A few words about this branch of our heritage..."
              className="w-full px-4 py-3 rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 text-sm bg-cream-50/40 text-forest-950 resize-none"
            />
          </div>

          <p className="text-xs text-forest-600">
            You will automatically become the root member node of this new tree.
          </p>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setCreateModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-cream-300 text-xs font-semibold text-forest-800 hover:bg-cream-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-5 py-2.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold shadow-md disabled:opacity-60 cursor-pointer"
            >
              {creating ? 'Creating...' : 'Create Tree'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
