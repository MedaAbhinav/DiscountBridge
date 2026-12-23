import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, AlertCircle, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../../layouts/AppLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { notificationsApi } from '../../api/notifications';
import { useNotifications } from '../../contexts/NotificationContext';
import type { Notification } from '../../types';

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { decrementUnread, clearUnread, refreshUnreadCount } = useNotifications();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await notificationsApi.list(0, 50);
      setItems(res.data.content);
      refreshUnreadCount();
    } catch {
      setError('Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }, [refreshUnreadCount]);

  useEffect(() => {
    load();
  }, [load]);

  const handleMarkRead = async (item: Notification) => {
    if (item.isRead) return;
    try {
      await notificationsApi.markRead(item.id);
      setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)));
      decrementUnread();
    } catch {
      toast.error('Failed to mark notification as read.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      clearUnread();
      toast.success('All notifications marked as read.');
    } catch {
      toast.error('Failed to update notifications.');
    }
  };

  const hasUnread = items.some((n) => !n.isRead);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Real-time updates for matched requests, acceptances, and cancellations.
            </p>
          </div>
          {hasUnread && (
            <button onClick={handleMarkAllRead} className="btn-secondary text-xs self-start sm:self-auto">
              <CheckCheck className="w-4 h-4" /> Mark All Read
            </button>
          )}
        </div>

        {error && (
          <div className="card p-4 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-sm text-red-700 dark:text-red-400">
              <AlertCircle className="w-4 h-4" /> {error}
            </span>
            <button onClick={load} className="btn-secondary text-xs py-1.5">Retry</button>
          </div>
        )}

        {loading ? (
          <div className="card p-12 flex justify-center">
            <LoadingSpinner />
          </div>
        ) : items.length === 0 ? (
          <div className="card p-12 text-center">
            <Bell className="w-10 h-10 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
              You're all caught up
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Notifications about matching discount requests will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                onClick={() => handleMarkRead(item)}
                className={`card p-4 flex items-start justify-between gap-4 cursor-pointer transition-colors ${
                  item.isRead
                    ? 'opacity-80'
                    : 'border-accent-300 dark:border-accent-800 bg-accent-50/40 dark:bg-accent-900/10'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {!item.isRead && (
                      <span className="w-2 h-2 rounded-full bg-accent-500 flex-shrink-0" />
                    )}
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {item.title}
                    </p>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{item.message}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(item.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>

                {item.referenceType === 'REQUEST' && item.referenceId && (
                  <Link
                    to={`/requests/${item.referenceId}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMarkRead(item);
                    }}
                    className="btn-secondary text-xs py-1.5 px-3 flex-shrink-0"
                  >
                    Open <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
