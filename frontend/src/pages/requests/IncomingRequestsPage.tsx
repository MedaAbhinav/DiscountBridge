import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, AlertCircle, ArrowRight, IndianRupee } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../../layouts/AppLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatusBadge from '../../components/requests/StatusBadge';
import { requestsApi } from '../../api/requests';
import { useNotifications } from '../../contexts/NotificationContext';
import type { DiscountRequest } from '../../types';

export default function IncomingRequestsPage() {
  const [requests, setRequests] = useState<DiscountRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actingId, setActingId] = useState<string | null>(null);
  const { refreshUnreadCount } = useNotifications();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await requestsApi.getIncomingRequests(0, 50);
      setRequests(res.data.content);
    } catch {
      setError('Failed to load incoming requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAccept = async (id: string) => {
    setActingId(id);
    try {
      const res = await requestsApi.acceptRequest(id);
      setRequests((prev) => prev.map((r) => (r.id === id ? res.data : r)));
      toast.success('Request accepted! Allocated exclusively to you.');
      refreshUnreadCount();
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not accept request.';
      toast.error(status === 409 ? 'Already taken by another cardholder or expired.' : msg);
      load();
    } finally {
      setActingId(null);
    }
  };

  const handleDecline = async (id: string) => {
    setActingId(id);
    try {
      const res = await requestsApi.declineRequest(id);
      setRequests((prev) => prev.map((r) => (r.id === id ? res.data : r)));
      toast.success('Request declined.');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not decline request.';
      toast.error(msg);
    } finally {
      setActingId(null);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Incoming Requests</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Requests matching your available cards. First cardholder to accept wins the allocation atomically.
          </p>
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
        ) : requests.length === 0 ? (
          <div className="card p-12 text-center">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
              No incoming requests yet
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Make sure you have added at least one card marked as <strong>Available</strong>.
            </p>
            <Link to="/cards" className="btn-primary">
              Manage My Cards
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => {
              const canRespond = req.status === 'REQUEST_SENT' && !req.recipientResponse;
              return (
                <div key={req.id} className="card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                        {req.productName}
                      </h3>
                      <StatusBadge status={req.recipientResponse || req.status} />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Customer: {req.customerName} · {req.platform} · {req.bankName}
                      {req.matchedCardVariant ? ` (Matched: ${req.matchedCardVariant})` : ''}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent-50 dark:bg-accent-900/20 text-accent-700 dark:text-accent-400 font-semibold">
                        <IndianRupee className="w-3 h-3" />
                        Earn ₹{Number(req.cardholderCommission).toLocaleString('en-IN')}
                      </span>
                      <span className="text-gray-600 dark:text-gray-300">
                        Order amount: ₹{Number(req.discountedPrice).toLocaleString('en-IN')}
                      </span>
                      <span className="text-gray-500 dark:text-gray-400">
                        Bank discount: ₹{Number(req.bankDiscount).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {canRespond && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleDecline(req.id)}
                          disabled={actingId === req.id}
                          className="btn-secondary text-xs py-2"
                        >
                          <X className="w-3.5 h-3.5" /> Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAccept(req.id)}
                          disabled={actingId === req.id}
                          className="btn-accent text-xs py-2"
                        >
                          {actingId === req.id ? (
                            <LoadingSpinner size="sm" />
                          ) : (
                            <>
                              <Check className="w-3.5 h-3.5" /> Accept
                            </>
                          )}
                        </button>
                      </>
                    )}
                    <Link to={`/requests/${req.id}`} className="btn-secondary text-xs py-2">
                      Details <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
