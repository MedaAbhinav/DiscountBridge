import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  AlertCircle,
  Check,
  X,
  XCircle,
  ExternalLink,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../../layouts/AppLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import StatusBadge from '../../components/requests/StatusBadge';
import { requestsApi } from '../../api/requests';
import type { DiscountRequest } from '../../types';

const TIMELINE_STEPS = [
  { key: 'REQUEST_CREATED', label: 'Request Created' },
  { key: 'REQUEST_SENT', label: 'Cardholders Notified' },
  { key: 'ACCEPTED', label: 'Cardholder Accepted' },
  { key: 'PAYMENT_VERIFIED', label: 'Payment Verified (Phase 4)' },
  { key: 'COMPLETED', label: 'Completed (Phase 5)' },
];

export default function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [req, setReq] = useState<DiscountRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const res = await requestsApi.getRequestById(id);
      setReq(res.data);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not load request details.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAction = async (action: 'accept' | 'decline' | 'cancel') => {
    if (!id) return;
    setActing(true);
    try {
      const res =
        action === 'accept'
          ? await requestsApi.acceptRequest(id)
          : action === 'decline'
            ? await requestsApi.declineRequest(id)
            : await requestsApi.cancelRequest(id);
      setReq(res.data);
      toast.success(
        action === 'accept'
          ? 'Request accepted!'
          : action === 'decline'
            ? 'Request declined.'
            : 'Request cancelled.'
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        `Failed to ${action} request.`;
      toast.error(msg);
      load();
    } finally {
      setActing(false);
    }
  };

  const statusRank: Record<string, number> = {
    REQUEST_CREATED: 0,
    MATCHING: 0,
    REQUEST_SENT: 1,
    ACCEPTED: 2,
    PAYMENT_PENDING: 2,
    PAYMENT_VERIFIED: 3,
    CHECKOUT_ACTIVE: 3,
    COMPLETED: 4,
  };
  const activeStep = req ? (statusRank[req.status] ?? -1) : -1;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          to={req?.viewerIsCustomer ? '/requests/my' : '/requests/incoming'}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <ArrowLeft className="w-4 h-4" /> Back to requests
        </Link>

        {loading ? (
          <div className="card p-12 flex justify-center">
            <LoadingSpinner />
          </div>
        ) : error || !req ? (
          <div className="card p-8 text-center space-y-3">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
            <p className="text-sm text-gray-600 dark:text-gray-400">{error || 'Request not found.'}</p>
          </div>
        ) : (
          <>
            {/* Header card */}
            <div className="card p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">{req.productName}</h1>
                  <StatusBadge status={req.status} />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {req.platform} · {req.bankName || 'Any Bank'}
                  {req.cardType ? ` · ${req.cardType}` : ''}
                  {req.cardVariant ? ` · ${req.cardVariant}` : ''}
                </p>
                {req.productUrl && (
                  <a
                    href={req.productUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary-900 dark:text-accent-400 hover:underline"
                  >
                    View product link <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {req.viewerIsCustomer &&
                  ['REQUEST_CREATED', 'MATCHING', 'REQUEST_SENT', 'ACCEPTED'].includes(req.status) && (
                    <button
                      onClick={() => handleAction('cancel')}
                      disabled={acting}
                      className="btn-secondary text-xs text-red-600 dark:text-red-400"
                    >
                      <XCircle className="w-4 h-4" /> Cancel Request
                    </button>
                  )}

                {!req.viewerIsCustomer && req.status === 'REQUEST_SENT' && !req.recipientResponse && (
                  <>
                    <button onClick={() => handleAction('decline')} disabled={acting} className="btn-secondary text-xs">
                      <X className="w-4 h-4" /> Decline
                    </button>
                    <button onClick={() => handleAction('accept')} disabled={acting} className="btn-accent text-xs">
                      {acting ? <LoadingSpinner size="sm" /> : <><Check className="w-4 h-4" /> Accept Request</>}
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Cost breakdown */}
              <div className="card p-6 space-y-3">
                <h2 className="font-semibold text-gray-900 dark:text-white">Financial Breakdown</h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Original Price</span>
                    <span>₹{Number(req.originalPrice).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-accent-600 dark:text-accent-400">
                    <span>Bank Discount</span>
                    <span>− ₹{Number(req.bankDiscount).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 pt-2">
                    <span>Discounted Price</span>
                    <span>₹{Number(req.discountedPrice).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Cardholder Commission (20%)</span>
                    <span>+ ₹{Number(req.cardholderCommission).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Platform Fee (10%)</span>
                    <span>+ ₹{Number(req.platformCommission).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-gray-900 dark:text-white border-t border-gray-200 dark:border-gray-700 pt-2">
                    <span>Total Payable</span>
                    <span>₹{Number(req.totalPayable).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-accent-600 dark:text-accent-400">
                    <span>Customer Net Savings</span>
                    <span>₹{Number(req.customerNetSavings).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="card p-6 space-y-4">
                <h2 className="font-semibold text-gray-900 dark:text-white">Status Timeline</h2>
                <div className="space-y-3">
                  {TIMELINE_STEPS.map((step, idx) => {
                    const done = activeStep >= idx;
                    return (
                      <div key={step.key} className="flex items-center gap-3">
                        {done ? (
                          <CheckCircle2 className="w-5 h-5 text-accent-500 flex-shrink-0" />
                        ) : (
                          <Clock className="w-5 h-5 text-gray-300 dark:text-gray-700 flex-shrink-0" />
                        )}
                        <span
                          className={`text-sm ${
                            done
                              ? 'text-gray-900 dark:text-white font-medium'
                              : 'text-gray-400 dark:text-gray-500'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {req.expiresAt && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-100 dark:border-gray-800">
                    Request window expires: {new Date(req.expiresAt).toLocaleString('en-IN')}
                  </p>
                )}
                {req.notes && (
                  <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800 text-xs text-gray-600 dark:text-gray-300">
                    <strong>Notes:</strong> {req.notes}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
