import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  PlusCircle,
  AlertCircle,
  IndianRupee,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../../layouts/AppLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { cardsApi } from '../../api/cards';
import { requestsApi } from '../../api/requests';
import type { Bank } from '../../types';

const PLATFORMS = ['AMAZON', 'FLIPKART', 'MYNTRA', 'AJIO', 'CROMA', 'RELIANCE_DIGITAL'];

export default function RaiseRequestPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [banks, setBanks] = useState<Bank[]>([]);
  const [platform, setPlatform] = useState('FLIPKART');
  const [productName, setProductName] = useState('');
  const [productUrl, setProductUrl] = useState('');
  const [bankId, setBankId] = useState('');
  const [cardType, setCardType] = useState('CREDIT');
  const [cardVariant, setCardVariant] = useState(searchParams.get('variant') || '');
  const [originalPrice, setOriginalPrice] = useState('25000');
  const [bankDiscount, setBankDiscount] = useState('3000');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const preBank = searchParams.get('bank')?.toUpperCase();
    cardsApi
      .getBanks()
      .then((res) => {
        setBanks(res.data);
        if (preBank) {
          const match = res.data.find((b) => b.code.toUpperCase() === preBank || b.id === preBank);
          setBankId(match?.id || res.data[0]?.id || '');
        } else {
          setBankId(res.data[0]?.id || '');
        }
      })
      .catch(() => {
        setError('Could not load supported banks. Make sure the backend is running.');
      });
  }, [searchParams]);

  // Client-side preview matching the backend default 70/20/10 split (backend always recalculates authoritatively)
  const preview = useMemo(() => {
    const orig = Number(originalPrice);
    const disc = Number(bankDiscount);
    if (!orig || !disc || orig <= 0 || disc <= 0 || disc >= orig) return null;

    const round2 = (n: number) => Math.round(n * 100) / 100;
    const discountedPrice = round2(orig - disc);
    const cardholderCommission = round2(disc * 0.2);
    const platformCommission = round2(disc * 0.1);
    const customerNetSavings = round2(disc - cardholderCommission - platformCommission);
    const totalPayable = round2(discountedPrice + cardholderCommission + platformCommission);

    return {
      originalPrice: round2(orig),
      bankDiscount: round2(disc),
      discountedPrice,
      cardholderCommission,
      platformCommission,
      customerNetSavings,
      totalPayable,
    };
  }, [originalPrice, bankDiscount]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (productName.trim().length < 2) {
      setError('Please enter a product name.');
      return;
    }
    if (!bankId) {
      setError('Please select a bank.');
      return;
    }
    if (!preview) {
      setError('Enter a valid original price and bank discount (discount must be less than price).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestsApi.createRequest({
        platform,
        productName: productName.trim(),
        productUrl: productUrl.trim() || undefined,
        bankId,
        cardType: cardType || undefined,
        cardVariant: cardVariant.trim() || undefined,
        originalPrice: preview.originalPrice,
        bankDiscount: preview.bankDiscount,
        notes: notes.trim() || undefined,
      });

      const matched = res.data.matchedCardholders ?? 0;
      toast.success(
        matched > 0
          ? `Request sent to ${matched} eligible ${matched === 1 ? 'cardholder' : 'cardholders'}!`
          : 'Request created! Waiting for matching cardholders.'
      );
      navigate(`/requests/${res.data.id}`, { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to create discount request.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Raise Discount Request</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            We'll instantly notify matching cardholders and let you know as soon as one accepts.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Request Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-2 card p-6 space-y-5" noValidate>
            {error && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Platform
                </label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="input-field"
                >
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Bank Offer
                </label>
                <select
                  value={bankId}
                  onChange={(e) => setBankId(e.target.value)}
                  className="input-field"
                  required
                >
                  <option value="">Select bank</option>
                  {banks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Product Name
              </label>
              <div className="relative">
                <ShoppingBag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="input-field pl-10"
                  placeholder="e.g., Samsung Galaxy S24 / Sony WH-1000XM5"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Product URL (optional)
              </label>
              <input
                type="url"
                value={productUrl}
                onChange={(e) => setProductUrl(e.target.value)}
                className="input-field"
                placeholder="https://www.flipkart.com/..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Card Type
                </label>
                <select
                  value={cardType}
                  onChange={(e) => setCardType(e.target.value)}
                  className="input-field"
                >
                  <option value="CREDIT">Credit Card</option>
                  <option value="DEBIT">Debit Card</option>
                  <option value="">Any</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Card Variant (optional)
                </label>
                <input
                  type="text"
                  value={cardVariant}
                  onChange={(e) => setCardVariant(e.target.value)}
                  className="input-field"
                  placeholder="Leave blank to match any variant"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Original Price (₹)
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="number"
                    min={1}
                    step="0.01"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="input-field pl-9"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Bank Discount Amount (₹)
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="number"
                    min={1}
                    step="0.01"
                    value={bankDiscount}
                    onChange={(e) => setBankDiscount(e.target.value)}
                    className="input-field pl-9"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Notes for Cardholder (optional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-field"
                placeholder="Any offer conditions, pincode timing, or checkout notes..."
                maxLength={1000}
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !preview}
              className="btn-accent w-full py-3 text-base"
            >
              {submitting ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <PlusCircle className="w-5 h-5" /> Submit Discount Request
                </>
              )}
            </button>
          </form>

          {/* Live Breakdown Sidebar */}
          <aside className="lg:col-span-1">
            <div className="card p-6 space-y-4 sticky top-20">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent-500" />
                <h2 className="font-semibold text-gray-900 dark:text-white">Cost Breakdown</h2>
              </div>

              {preview ? (
                <>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Original Price</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        ₹{preview.originalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-accent-600 dark:text-accent-400">
                      <span>Bank Discount</span>
                      <span className="font-medium">
                        − ₹{preview.bankDiscount.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 pt-2">
                      <span>Discounted Price</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        ₹{preview.discountedPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Cardholder Commission (20%)</span>
                      <span>+ ₹{preview.cardholderCommission.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Platform Fee (10%)</span>
                      <span>+ ₹{preview.platformCommission.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between items-baseline">
                    <span className="font-semibold text-gray-900 dark:text-white">Total Payable</span>
                    <span className="text-xl font-bold text-primary-900 dark:text-white">
                      ₹{preview.totalPayable.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-accent-50 dark:bg-accent-900/20 border border-accent-200 dark:border-accent-800">
                    <div className="flex items-center gap-2 text-accent-700 dark:text-accent-400 font-semibold text-sm">
                      <CheckCircle2 className="w-4 h-4" />
                      You save ₹{preview.customerNetSavings.toLocaleString('en-IN')} (70%)
                    </div>
                    <p className="text-xs text-accent-700/80 dark:text-accent-400/80 mt-1">
                      Final breakdown is calculated authoritatively by the server on submission.
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Enter a valid product price and bank discount to preview your savings and fees.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </AppLayout>
  );
}
