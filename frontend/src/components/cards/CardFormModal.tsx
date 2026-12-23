import { useEffect, useState } from 'react';
import { X, AlertCircle, ShieldAlert } from 'lucide-react';
import type { Bank, Card, CardPayload } from '../../types';
import LoadingSpinner from '../ui/LoadingSpinner';

const PLATFORMS = ['AMAZON', 'FLIPKART', 'MYNTRA', 'AJIO', 'CROMA', 'RELIANCE_DIGITAL'];

interface CardFormModalProps {
  open: boolean;
  banks: Bank[];
  editingCard?: Card | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (payload: CardPayload) => Promise<void>;
}

export default function CardFormModal({
  open,
  banks,
  editingCard,
  saving,
  onClose,
  onSubmit,
}: CardFormModalProps) {
  const [bankId, setBankId] = useState('');
  const [category, setCategory] = useState<'CREDIT' | 'DEBIT'>('CREDIT');
  const [variant, setVariant] = useState('');
  const [lastFour, setLastFour] = useState('');
  const [supportedPlatforms, setSupportedPlatforms] = useState<string[]>(['AMAZON', 'FLIPKART']);
  const [offerInfo, setOfferInfo] = useState('');
  const [simulatedLimit, setSimulatedLimit] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingCard) {
      setBankId(editingCard.bankId);
      setCategory(editingCard.category === 'DEBIT' ? 'DEBIT' : 'CREDIT');
      setVariant(editingCard.variant);
      const digits = editingCard.maskedIdentifier.slice(-4);
      setLastFour(/^\d{4}$/.test(digits) ? digits : '');
      setSupportedPlatforms(editingCard.supportedPlatforms || []);
      setOfferInfo(editingCard.offerInfo || '');
      setSimulatedLimit(
        editingCard.simulatedLimit !== undefined && editingCard.simulatedLimit !== null
          ? String(editingCard.simulatedLimit)
          : ''
      );
      setIsAvailable(editingCard.isAvailable);
    } else {
      setBankId(banks[0]?.id || '');
      setCategory('CREDIT');
      setVariant('');
      setLastFour('');
      setSupportedPlatforms(['AMAZON', 'FLIPKART']);
      setOfferInfo('');
      setSimulatedLimit('');
      setIsAvailable(true);
    }
  }, [open, editingCard, banks]);

  if (!open) return null;

  const togglePlatform = (platform: string) => {
    setSupportedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!bankId) {
      setError('Please select a bank.');
      return;
    }
    if (variant.trim().length < 2) {
      setError('Please enter a card variant (e.g., Regalia Gold, Millennia).');
      return;
    }
    if (!/^\d{4}$/.test(lastFour)) {
      setError('Enter exactly 4 digits for the masked reference (never enter a full card number).');
      return;
    }
    if (supportedPlatforms.length === 0) {
      setError('Select at least one supported platform.');
      return;
    }

    const parsedLimit = simulatedLimit.trim() === '' ? null : Number(simulatedLimit);
    if (parsedLimit !== null && (Number.isNaN(parsedLimit) || parsedLimit < 0)) {
      setError('Simulated limit must be a non-negative number.');
      return;
    }

    try {
      await onSubmit({
        bankId,
        category,
        variant: variant.trim(),
        maskedIdentifier: `XXXX-XXXX-XXXX-${lastFour}`,
        supportedPlatforms,
        offerInfo: offerInfo.trim() || undefined,
        simulatedLimit: parsedLimit,
        isAvailable,
      });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not save card. Please check your details and try again.';
      setError(msg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-modal-title"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
          <h2 id="card-modal-title" className="text-lg font-semibold text-gray-900 dark:text-white">
            {editingCard ? 'Edit Card' : 'Add Eligible Card'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
            <ShieldAlert className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>
              <strong>Security reminder:</strong> Never enter your real card number, CVV, or PIN.
              Only enter a fictional or last-4-digit reference.
            </span>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Bank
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

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Card Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value === 'DEBIT' ? 'DEBIT' : 'CREDIT')}
                className="input-field"
              >
                <option value="CREDIT">Credit Card</option>
                <option value="DEBIT">Debit Card</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Card Variant
              </label>
              <input
                type="text"
                value={variant}
                onChange={(e) => setVariant(e.target.value)}
                className="input-field"
                placeholder="e.g., Regalia Gold"
                maxLength={100}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Masked Reference (Last 4 Digits)
              </label>
              <div className="flex items-center">
                <span className="px-2.5 py-2.5 rounded-l-lg border border-r-0 border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 text-xs font-mono text-gray-500 dark:text-gray-400">
                  XXXX-XXXX-XXXX-
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={lastFour}
                  onChange={(e) => setLastFour(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="input-field rounded-l-none font-mono"
                  placeholder="1234"
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Supported Platforms
            </label>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((platform) => {
                const selected = supportedPlatforms.includes(platform);
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => togglePlatform(platform)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selected
                        ? 'bg-primary-900 text-white border-primary-900'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    {platform.replace('_', ' ')}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Offer Details (optional)
            </label>
            <textarea
              rows={2}
              value={offerInfo}
              onChange={(e) => setOfferInfo(e.target.value)}
              className="input-field"
              placeholder="e.g., 10% instant discount up to ₹3,000 on electronics"
              maxLength={500}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Simulated Limit (₹)
              </label>
              <input
                type="number"
                min={0}
                step={500}
                value={simulatedLimit}
                onChange={(e) => setSimulatedLimit(e.target.value)}
                className="input-field"
                placeholder="e.g., 100000"
              />
            </div>

            <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-accent-500 focus:ring-accent-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Available for matching
              </span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-gray-800">
            <button type="button" onClick={onClose} className="btn-secondary" disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary min-w-[120px]" disabled={saving}>
              {saving ? <LoadingSpinner size="sm" /> : editingCard ? 'Save Changes' : 'Add Card'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
