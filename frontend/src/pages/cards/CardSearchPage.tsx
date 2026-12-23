import { useCallback, useEffect, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Users,
  AlertCircle,
  IndianRupee,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AppLayout from '../../layouts/AppLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import BankCardVisual from '../../components/cards/BankCardVisual';
import { cardsApi } from '../../api/cards';
import type { Bank, CardSearchItem } from '../../types';

const PLATFORMS = ['AMAZON', 'FLIPKART', 'MYNTRA', 'AJIO', 'CROMA', 'RELIANCE_DIGITAL'];
const PAGE_SIZE = 9;

export default function CardSearchPage() {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [results, setResults] = useState<CardSearchItem[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(0);

  const [variantQuery, setVariantQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [availableOnly, setAvailableOnly] = useState(true);
  const [minLimit, setMinLimit] = useState('');
  const [maxLimit, setMaxLimit] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    cardsApi
      .getBanks()
      .then((res) => setBanks(res.data))
      .catch(() => {
        // Handled cleanly in search state
      });
  }, []);

  const runSearch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await cardsApi.searchCards({
        bank: selectedBank || undefined,
        variant: appliedQuery.trim() || undefined,
        platform: selectedPlatform || undefined,
        category: selectedCategory || undefined,
        available: availableOnly ? true : undefined,
        minLimit: minLimit !== '' ? Number(minLimit) : undefined,
        maxLimit: maxLimit !== '' ? Number(maxLimit) : undefined,
        page,
        size: PAGE_SIZE,
      });
      setResults(res.data.content);
      setTotalElements(res.data.totalElements);
      setTotalPages(res.data.totalPages);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to search cards. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [selectedBank, appliedQuery, selectedPlatform, selectedCategory, availableOnly, minLimit, maxLimit, page]);

  useEffect(() => {
    runSearch();
  }, [runSearch]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    setAppliedQuery(variantQuery);
  };

  const resetFilters = () => {
    setVariantQuery('');
    setAppliedQuery('');
    setSelectedBank('');
    setSelectedPlatform('');
    setSelectedCategory('');
    setAvailableOnly(true);
    setMinLimit('');
    setMaxLimit('');
    setPage(0);
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Find Cards</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Discover available bank card benefits. Cardholder personal details stay completely private.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            className="btn-secondary lg:hidden self-start"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Search bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={variantQuery}
              onChange={(e) => setVariantQuery(e.target.value)}
              placeholder="Search by bank, card variant, or offer (e.g., Regalia, Flipkart Axis, cashback)..."
              className="input-field pl-10"
            />
          </div>
          <button type="submit" className="btn-primary px-6">
            Search
          </button>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filter sidebar */}
          <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block lg:col-span-1`}>
            <div className="card p-5 space-y-5 sticky top-20">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" /> Filters
                </h2>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs text-primary-900 dark:text-accent-400 hover:underline"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                  Bank
                </label>
                <select
                  value={selectedBank}
                  onChange={(e) => {
                    setSelectedBank(e.target.value);
                    setPage(0);
                  }}
                  className="input-field"
                >
                  <option value="">All Banks</option>
                  {banks.map((b) => (
                    <option key={b.id} value={b.code}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                  Platform
                </label>
                <select
                  value={selectedPlatform}
                  onChange={(e) => {
                    setSelectedPlatform(e.target.value);
                    setPage(0);
                  }}
                  className="input-field"
                >
                  <option value="">All Platforms</option>
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setPage(0);
                  }}
                  className="input-field"
                >
                  <option value="">All Categories</option>
                  <option value="CREDIT">Credit</option>
                  <option value="DEBIT">Debit</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                    Min Limit (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={minLimit}
                    onChange={(e) => {
                      setMinLimit(e.target.value);
                      setPage(0);
                    }}
                    placeholder="0"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                    Max Limit (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={maxLimit}
                    onChange={(e) => {
                      setMaxLimit(e.target.value);
                      setPage(0);
                    }}
                    placeholder="Any"
                    className="input-field"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => {
                    setAvailableOnly(e.target.checked);
                    setPage(0);
                  }}
                  className="w-4 h-4 rounded border-gray-300 text-accent-500 focus:ring-accent-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Available only
                </span>
              </label>
            </div>
          </aside>

          {/* Results area */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {loading
                  ? 'Searching...'
                  : `${totalElements} matching ${totalElements === 1 ? 'card' : 'cards'} found`}
              </p>
            </div>

            {error && (
              <div className="card p-4 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm text-red-700 dark:text-red-400">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </div>
                <button type="button" onClick={runSearch} className="btn-secondary text-xs py-1.5">
                  Retry
                </button>
              </div>
            )}

            {loading ? (
              <div className="card p-12 flex flex-col items-center justify-center gap-3">
                <LoadingSpinner />
                <p className="text-sm text-gray-500 dark:text-gray-400">Finding matching cards...</p>
              </div>
            ) : results.length === 0 ? (
              <div className="card p-12 text-center">
                <Search className="w-10 h-10 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
                  No matching cards found
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Try clearing some filters or searching for another bank or platform.
                </p>
                <button type="button" onClick={resetFilters} className="btn-secondary">
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {results.map((item) => (
                    <div key={item.id} className="card p-4 flex flex-col gap-3">
                      <BankCardVisual
                        bankName={item.bankName}
                        bankCode={item.bankCode}
                        category={item.category}
                        variant={item.variant}
                        isAvailable={item.isAvailable}
                        isVerified={item.isVerified}
                        isDemo={item.isDemo}
                      />

                      <div className="flex flex-wrap gap-1.5">
                        {item.supportedPlatforms.map((platform) => (
                          <span key={platform} className="badge-neutral text-[11px]">
                            {platform.replace('_', ' ')}
                          </span>
                        ))}
                      </div>

                      {item.offerInfo && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 flex-1">
                          {item.offerInfo}
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-primary-900 dark:text-accent-400">
                          <Users className="w-3.5 h-3.5" />
                          {item.cardholderCount}{' '}
                          {item.cardholderCount === 1 ? 'cardholder' : 'cardholders'}
                        </span>

                        {item.simulatedLimit !== undefined && item.simulatedLimit !== null && (
                          <span className="inline-flex items-center gap-0.5 text-gray-500 dark:text-gray-400">
                            <IndianRupee className="w-3 h-3" />
                            {Number(item.simulatedLimit).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/requests/raise?bank=${encodeURIComponent(item.bankCode)}&variant=${encodeURIComponent(item.variant)}`}
                        className="btn-accent text-xs py-2 w-full"
                      >
                        Request This Offer
                      </Link>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Page {page + 1} of {totalPages}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                        disabled={page === 0}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        <ChevronLeft className="w-4 h-4" /> Prev
                      </button>
                      <button
                        type="button"
                        onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                        disabled={page >= totalPages - 1}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        Next <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
