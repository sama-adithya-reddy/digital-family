import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Bell,
  CheckCircle2,
  Users,
  Check,
  Clock,
  Sparkles,
} from 'lucide-react';

export const NotificationsPage = () => {
  const { setUnreadNotifications } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const res = await api.getNotifications();
      if (res.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
        setUnreadNotifications(res.data.unreadCount || 0);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkOne = async (id) => {
    try {
      await api.markNotificationRead(id);
      loadNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAll = async () => {
    try {
      await api.markAllNotificationsRead();
      loadNotifications();
    } catch (err) {
      console.error(err);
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
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-cream-300">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-forest-900 text-gold-400 flex items-center justify-center shadow-xs">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-forest-950">
                Notifications
              </h1>
              <p className="text-xs text-forest-600">
                Stay updated on mutual connection requests and tree activities.
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAll}
              className="px-3.5 py-1.5 rounded-xl border border-cream-300 hover:bg-cream-100 text-xs font-semibold text-forest-800 transition-colors cursor-pointer"
            >
              Mark all as read
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {notifications.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 border border-cream-300 text-center space-y-2">
              <Bell className="w-8 h-8 text-forest-400 mx-auto" />
              <p className="text-sm font-semibold text-forest-950">No notifications yet</p>
              <p className="text-xs text-forest-600">
                You're all caught up with your family activity!
              </p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => !notif.read && handleMarkOne(notif.id)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                  notif.read
                    ? 'bg-white border-cream-200 text-forest-800'
                    : 'bg-amber-50/80 border-amber-200 shadow-xs'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        notif.type === 'CONNECTION_REQUEST'
                          ? 'bg-amber-100 text-amber-800'
                          : notif.type === 'REQUEST_ACCEPTED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-forest-100 text-forest-800'
                      }`}
                    >
                      {notif.type === 'CONNECTION_REQUEST' ? (
                        <Users className="w-4 h-4" />
                      ) : notif.type === 'REQUEST_ACCEPTED' ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <h4
                        className={`text-sm ${
                          notif.read ? 'font-medium text-forest-950' : 'font-bold text-forest-950'
                        }`}
                      >
                        {notif.title}
                      </h4>
                      <p className="text-xs text-forest-700 leading-relaxed mt-0.5">
                        {notif.message}
                      </p>
                      <span className="block text-[10px] text-forest-500 pt-1.5">
                        {new Date(notif.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {!notif.read && (
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0 mt-2" />
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
