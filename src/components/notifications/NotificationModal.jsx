import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../ui/Modal';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import {
  isPushSupported,
  getNotificationPermission,
  subscribeToPushNotifications,
  unsubscribeFromPushNotifications,
  getPushSubscription,
} from '../../utils/pushManager';
import {
  Bell,
  BellRing,
  CheckCheck,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  MessageSquare,
  Sparkles,
  ExternalLink,
  Check,
  XCircle,
  Filter,
} from 'lucide-react';

export const NotificationModal = ({ isOpen, onClose }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'unread' | 'reviews'
  const [pushStatus, setPushStatus] = useState('unknown');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [pushMessage, setPushMessage] = useState('');

  const { socket } = useSocket();
  const { currentWorkspace } = useWorkspace();
  const navigate = useNavigate();

  // Check push support and current permission
  useEffect(() => {
    if (!isPushSupported()) {
      setPushStatus('unsupported');
    } else {
      const perm = getNotificationPermission();
      setPushStatus(perm);
      if (perm === 'granted') {
        getPushSubscription().then((sub) => {
          if (!sub) setPushStatus('default');
        });
      }
    }
  }, [isOpen]);

  // Fetch notifications
  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/notifications', {
        params: {
          workspaceId: currentWorkspace?._id,
          limit: 50,
        },
      });
      setNotifications(res.data?.data?.notifications || []);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen, currentWorkspace?._id]);

  // Real-time socket listener
  useEffect(() => {
    if (!socket) return;
    const handleNewNotification = (notif) => {
      setNotifications((prev) => [notif, ...prev]);
    };
    socket.on('notification:new', handleNewNotification);
    return () => {
      socket.off('notification:new', handleNewNotification);
    };
  }, [socket]);

  // Handle Push Permission Request
  const handleEnablePush = async () => {
    try {
      setIsSubscribing(true);
      setPushMessage('');
      await subscribeToPushNotifications();
      setPushStatus('granted');
      setPushMessage('Browser push notifications enabled successfully!');
    } catch (err) {
      console.error('Failed to enable push:', err);
      setPushStatus(getNotificationPermission());
      setPushMessage(err.message || 'Could not enable push notifications.');
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleDisablePush = async () => {
    try {
      setIsSubscribing(true);
      await unsubscribeFromPushNotifications();
      setPushStatus('default');
      setPushMessage('Browser push notifications disabled.');
    } catch (err) {
      console.error('Failed to disable push:', err);
    } finally {
      setIsSubscribing(false);
    }
  };

  // Mark single as read
  const handleMarkRead = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, readAt: new Date() } : n))
      );
    } catch (err) {
      console.error('Failed to mark read:', err);
    }
  };

  // Mark all as read
  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all', {
        workspaceId: currentWorkspace?._id,
      });
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, readAt: n.readAt || new Date() }))
      );
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  // Navigation to task
  const handleOpenTask = (notif) => {
    if (!notif.readAt) {
      handleMarkRead(notif._id);
    }
    onClose();
    if (notif.resourceType === 'task' && notif.resourceId) {
      navigate(`/tasks?taskId=${notif.resourceId}`);
    } else if (notif.taskId) {
      navigate(`/tasks?taskId=${notif.taskId}`);
    }
  };

  const unreadList = notifications.filter((n) => !n.readAt);
  const reviewList = notifications.filter((n) => {
    const text = `${n.title} ${n.message}`.toLowerCase();
    return (
      text.includes('review') ||
      text.includes('approved') ||
      text.includes('rejected') ||
      text.includes('points') ||
      text.includes('supervisor') ||
      text.includes('feedback')
    );
  });

  const displayedList =
    activeTab === 'unread'
      ? unreadList
      : activeTab === 'reviews'
      ? reviewList
      : notifications;

  const getIcon = (notif) => {
    const text = `${notif.title} ${notif.message}`.toLowerCase();
    if (text.includes('approved') || text.includes('15 points') || text.includes('reward')) {
      return (
        <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-100 dark:border-emerald-800">
          <Sparkles className="w-5 h-5" />
        </div>
      );
    }
    if (text.includes('rejected') || text.includes('revision') || text.includes('deducted')) {
      return (
        <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-100 dark:border-rose-800">
          <AlertTriangle className="w-5 h-5" />
        </div>
      );
    }
    if (text.includes('assigned') || notif.type === 'task_assigned') {
      return (
        <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-100 dark:border-indigo-800">
          <UserCheck className="w-5 h-5" />
        </div>
      );
    }
    if (notif.type === 'comment_added') {
      return (
        <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-800">
          <MessageSquare className="w-5 h-5" />
        </div>
      );
    }
    return (
      <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
        <Bell className="w-5 h-5" />
      </div>
    );
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Your notices"
      description="View updates, supervisor reviews, and manage your browser push notifications"
      size="lg"
    >
      <div className="space-y-4">
        {/* VAPID Web Push Banner */}
        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shrink-0">
                <BellRing className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  Web Push Notifications
                  {pushStatus === 'granted' && (
                    <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 inline-flex items-center gap-1">
                      <Check className="w-3 h-3" /> Enabled
                    </span>
                  )}
                  {pushStatus === 'denied' && (
                    <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-800 inline-flex items-center gap-1">
                      <XCircle className="w-3 h-3" /> Blocked in browser
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Receive native browser alerts for task assignments, supervisor reviews, and points updates.
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              {pushStatus !== 'granted' && pushStatus !== 'unsupported' && pushStatus !== 'denied' && (
                <button
                  onClick={handleEnablePush}
                  disabled={isSubscribing}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {isSubscribing ? 'Enabling...' : 'Enable Push'}
                </button>
              )}
              {pushStatus === 'granted' && (
                <button
                  onClick={handleDisablePush}
                  disabled={isSubscribing}
                  className="px-2.5 py-1 text-xs font-medium rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-700/50 transition-colors cursor-pointer dark:text-slate-400"
                >
                  Turn off
                </button>
              )}
            </div>
          </div>
          {pushMessage && (
            <p className="text-[11px] mt-2 font-medium text-indigo-600 dark:text-indigo-400">
              {pushMessage}
            </p>
          )}
        </div>

        {/* Navigation Tabs & Mark All as Read */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setActiveTab('unread')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'unread'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Unread
              {unreadList.length > 0 && (
                <span className="px-1.5 py-0.2 text-[10px] font-black rounded-full bg-rose-500 text-white">
                  {unreadList.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'reviews'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Reviews & Points ({reviewList.length})
            </button>
          </div>

          {unreadList.length > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:underline cursor-pointer self-end sm:self-auto dark:hover:text-indigo-300"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark all as read
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="max-h-[380px] overflow-y-auto pr-1 space-y-2.5">
          {loading ? (
            <div className="py-12 text-center text-slate-400 dark:text-slate-400 text-xs font-medium">
              Loading notifications...
            </div>
          ) : displayedList.length === 0 ? (
            <div className="py-12 text-center text-slate-400 dark:text-slate-400 space-y-2">
              <Bell className="w-8 h-8 mx-auto opacity-40" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {activeTab === 'unread'
                  ? 'No unread notifications'
                  : activeTab === 'reviews'
                  ? 'No supervisor review notifications yet'
                  : 'No notifications found'}
              </p>
              <p className="text-[11px]">
                {activeTab === 'unread'
                  ? 'You are all caught up!'
                  : 'When tasks are reviewed or points change, they will show up here.'}
              </p>
            </div>
          ) : (
            displayedList.map((notif) => {
              const isUnread = !notif.readAt;
              const hasTask = Boolean(
                (notif.resourceType === 'task' && notif.resourceId) || notif.taskId
              );
              const isRejection =
                notif.title?.toLowerCase().includes('revision') ||
                notif.message?.toLowerCase().includes('rejected');
              const isApproval =
                notif.title?.toLowerCase().includes('approved') ||
                notif.title?.toLowerCase().includes('reward');

              return (
                <div
                  key={notif._id}
                  className={`p-3.5 rounded-xl border transition-all text-left flex items-start gap-3.5 ${
                    isUnread
                      ? 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800/60 shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {getIcon(notif)}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 truncate">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                          {notif.title}
                        </h4>
                        {isUnread && (
                          <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 dark:text-slate-400 shrink-0">
                        {formatTime(notif.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {notif.message}
                    </p>

                    {/* Special callout card for supervisor feedback */}
                    {isRejection && (
                      <div className="mt-2 p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-[11px] text-rose-800 dark:text-rose-200 flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                        <div>
                          <span className="font-bold">Supervisor Feedback:</span> Check the rejection note and revise your task deliverables.
                        </div>
                      </div>
                    )}

                    {isApproval && (
                      <div className="mt-2 p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-800 dark:text-emerald-200 flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                        <div>
                          <span className="font-bold">Deliverable Verified:</span> +15 points have been credited to your profile.
                        </div>
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-between gap-2">
                      {hasTask ? (
                        <button
                          onClick={() => handleOpenTask(notif)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline cursor-pointer"
                        >
                          <span>Open Task Details</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      ) : (
                        <span />
                      )}

                      {isUnread && (
                        <button
                          onClick={(e) => handleMarkRead(notif._id, e)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
};

export default NotificationModal;
