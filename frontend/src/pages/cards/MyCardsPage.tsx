import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  CreditCard,
  AlertCircle,
  Power,
  IndianRupee,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../../layouts/AppLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import BankCardVisual from '../../components/cards/BankCardVisual';
import CardFormModal from '../../components/cards/CardFormModal';
import DeleteConfirmDialog from '../../components/cards/DeleteConfirmDialog';
import { cardsApi } from '../../api/cards';
import type { Bank, Card, CardPayload } from '../../types';

export default function MyCardsPage() {
  const [cards, setCards] = useState<Card[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Card | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [cardsRes, banksRes] = await Promise.all([
        cardsApi.getMyCards(0, 50),
        cardsApi.getBanks(),
      ]);
      setCards(cardsRes.data.content);
      setBanks(banksRes.data);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to load your cards. Please check that the backend is running.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenAdd = () => {
    setEditingCard(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (card: Card) => {
    setEditingCard(card);
    setModalOpen(true);
  };

  const handleSaveCard = async (payload: CardPayload) => {
    setSaving(true);
    try {
      if (editingCard) {
        const res = await cardsApi.updateCard(editingCard.id, payload);
        setCards((prev) => prev.map((c) => (c.id === editingCard.id ? res.data : c)));
        toast.success('Card updated successfully.');
      } else {
        const res = await cardsApi.createCard(payload);
        setCards((prev) => [res.data, ...prev]);
        toast.success('Card added successfully.');
      }
      setModalOpen(false);
      setEditingCard(null);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (card: Card) => {
    setTogglingId(card.id);
    try {
      const res = await cardsApi.toggleAvailability(card.id, !card.isAvailable);
      setCards((prev) => prev.map((c) => (c.id === card.id ? res.data : c)));
      toast.success(res.data.isAvailable ? 'Card marked available.' : 'Card paused.');
    } catch {
      toast.error('Failed to update availability.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await cardsApi.deleteCard(deleteTarget.id);
      setCards((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      toast.success('Card removed.');
      setDeleteTarget(null);
    } catch {
      toast.error('Failed to remove card.');
    } finally {
      setDeleting(false);
    }
  };

  const availableCount = cards.filter((c) => c.isAvailable).length;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Cards</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Manage eligible cards using masked references only — never real card numbers.
            </p>
          </div>
          <button type="button" onClick={handleOpenAdd} className="btn-primary self-start sm:self-auto">
            <Plus className="w-4 h-4" /> Add Card
          </button>
        </div>

        {/* Summary strip */}
        {!loading && cards.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="card p-4">
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Cards</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">
                {cards.length}
              </p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500 dark:text-gray-400">Available for Matching</p>
              <p className="text-2xl font-bold text-accent-600 dark:text-accent-400 mt-0.5">
                {availableCount}
              </p>
            </div>
            <div className="card p-4 col-span-2 sm:col-span-1">
              <p className="text-xs text-gray-500 dark:text-gray-400">Paused</p>
              <p className="text-2xl font-bold text-gray-600 dark:text-gray-300 mt-0.5">
                {cards.length - availableCount}
              </p>
            </div>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="card p-4 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-red-700 dark:text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
            <button type="button" onClick={loadData} className="btn-secondary text-xs py-1.5">
              Retry
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className="card p-12 flex flex-col items-center justify-center gap-3">
            <LoadingSpinner />
            <p className="text-sm text-gray-500 dark:text-gray-400">Loading your cards...</p>
          </div>
        ) : cards.length === 0 ? (
          /* Empty state */
          <div className="card p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-4">
              <CreditCard className="w-8 h-8 text-primary-900 dark:text-accent-400" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
              No cards added yet
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
              Add your eligible credit or debit card metadata so customers can match with you
              and you can start earning commissions on bank offers.
            </p>
            <button type="button" onClick={handleOpenAdd} className="btn-primary">
              <Plus className="w-4 h-4" /> Add Your First Card
            </button>
          </div>
        ) : (
          /* Card grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {cards.map((card) => (
              <div key={card.id} className="card p-4 flex flex-col gap-4">
                <BankCardVisual
                  bankName={card.bankName}
                  bankCode={card.bankCode}
                  category={card.category}
                  variant={card.variant}
                  maskedIdentifier={card.maskedIdentifier}
                  isAvailable={card.isAvailable}
                  isVerified={card.isVerified}
                  isDemo={card.isDemo}
                />

                <div className="space-y-2.5 flex-1">
                  <div className="flex flex-wrap gap-1.5">
                    {card.supportedPlatforms.map((platform) => (
                      <span key={platform} className="badge-info text-[11px]">
                        {platform.replace('_', ' ')}
                      </span>
                    ))}
                  </div>

                  {card.offerInfo && (
                    <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                      {card.offerInfo}
                    </p>
                  )}

                  {card.simulatedLimit !== undefined && card.simulatedLimit !== null && (
                    <div className="flex items-center gap-1 text-xs font-medium text-gray-700 dark:text-gray-300">
                      <IndianRupee className="w-3.5 h-3.5 text-gray-400" />
                      Simulated limit:{' '}
                      <span>
                        ₹{Number(card.simulatedLimit).toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
                  <button
                    type="button"
                    onClick={() => handleToggleAvailability(card)}
                    disabled={togglingId === card.id}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      card.isAvailable
                        ? 'bg-accent-50 text-accent-700 hover:bg-accent-100 dark:bg-accent-900/20 dark:text-accent-400'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
                    }`}
                  >
                    {togglingId === card.id ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <>
                        <Power className="w-3.5 h-3.5" />
                        {card.isAvailable ? 'Available' : 'Paused'}
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(card)}
                      className="p-2 rounded-lg text-gray-500 hover:text-primary-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                      title="Edit card"
                      aria-label={`Edit ${card.variant}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(card)}
                      className="p-2 rounded-lg text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                      title="Remove card"
                      aria-label={`Remove ${card.variant}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <CardFormModal
        open={modalOpen}
        banks={banks}
        editingCard={editingCard}
        saving={saving}
        onClose={() => {
          setModalOpen(false);
          setEditingCard(null);
        }}
        onSubmit={handleSaveCard}
      />

      <DeleteConfirmDialog
        open={!!deleteTarget}
        cardLabel={deleteTarget ? `${deleteTarget.bankName} ${deleteTarget.variant}` : ''}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </AppLayout>
  );
}
