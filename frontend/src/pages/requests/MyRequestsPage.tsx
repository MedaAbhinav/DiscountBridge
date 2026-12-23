import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, ArrowRight, Users, AlertCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../../layouts/AppLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatusBadge from '../../components/requests/StatusBadge';
import { requestsApi } from '../../api/requests';
import type { DiscountRequest } from '../../types';

export default function MyRequestsPage() {
  const [requests, setRequests] = useState<DiscountRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await requestsApi.getMyRequests(0, 50);
      setRequests(res.data.content);
    } catch {
      setError('Failed to load your requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async (id: string) => {
    setCancellingId(id);
    try {
      const res = await requestsApi.cancelRequest(id);
      setRequests((prev) => prev.map((r) => (r.id === id ? res.data : r)));
      toast.success('Request cancelled.');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not cancel request.';
      toast.error(msg);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Requests</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Track discount requests you have submitted and their matching status.
            </p>
          </div>
          <Link to="/requests/raise" className="btn-primary self-start sm:self-auto">
            <PlusCircle className="w-4 h-4" /> Raise Request
          </Link>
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
              No discount requests yet
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Submit your first request to get matched with an eligible cardholder.
            </p>
            <Link to="/requests/raise" className="btn-primary">
              <PlusCircle className="w-4 h-4" /> Raise Your First Request
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => {
              const canCancel = ['REQUEST_CREATED', 'MATCHING', 'REQUEST_SENT', 'ACCEPTED'].includes(req.status);
              return (
                <div key={req.id} className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                        {req.productName}
                      </h3>
                      <StatusBadge status={req.status} />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {req.platform} · {req.bankName || 'Any Bank'}
                      {req.cardVariant ? ` (${req.cardVariant})` : ''} · Created{' '}
                      {new Date(req.createdAt).toLocaleString('en-IN')}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
                      <span className="text-gray-600 dark:text-gray-300">
                        Total payable: <strong>₹{Number(req.totalPayable).toLocaleString('en-IN')}</strong>
                      </span>
                      <span className="text-accent-600 dark:text-accent-400 font-medium">
                        Net savings: ₹{Number(req.customerNetSavings).toLocaleString('en-IN')}
                      </span>
                      <span className="inline-flex items-center gap-1 text-gray-500 dark:text-gray-400">
                        <Users className="w-3.5 h-3.5" /> {req.matchedCardholders ?? 0} notified
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => handleCancel(req.id)}
                        disabled={cancellingId === req.id}
                        className="btn-secondary text-xs py-2 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50"
                      >
                        {cancellingId === req.id ? (
                          <LoadingSpinner size="sm" />
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" /> Cancel
                          </>
                        )}
                      </button>
                    )}
                    <Link to={`/requests/${req.id}`} className="btn-primary text-xs py-2">
                      View <ArrowRight className="w-3.5 h-3.5" />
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
