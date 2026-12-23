import { ShieldCheck, CreditCard } from 'lucide-react';

interface BankCardVisualProps {
  bankName: string;
  bankCode?: string;
  category: string;
  variant: string;
  maskedIdentifier?: string;
  isAvailable: boolean;
  isVerified: boolean;
  isDemo?: boolean;
}

const BANK_GRADIENTS: Record<string, string> = {
  HDFC: 'from-blue-900 via-blue-800 to-indigo-900',
  ICICI: 'from-orange-700 via-amber-700 to-red-800',
  SBI: 'from-sky-800 via-blue-700 to-cyan-800',
  AXIS: 'from-rose-900 via-fuchsia-900 to-purple-900',
  KOTAK: 'from-red-800 via-rose-800 to-slate-900',
};

export default function BankCardVisual({
  bankName,
  bankCode,
  category,
  variant,
  maskedIdentifier,
  isAvailable,
  isVerified,
  isDemo,
}: BankCardVisualProps) {
  const code = (bankCode || bankName.split(' ')[0] || '').toUpperCase();
  const gradient = BANK_GRADIENTS[code] || 'from-primary-900 via-primary-800 to-slate-900';

  return (
    <div
      className={`relative rounded-xl p-5 text-white bg-gradient-to-br ${gradient} shadow-md overflow-hidden select-none`}
    >
      {/* Decorative circles */}
      <div className="pointer-events-none absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -left-6 -bottom-10 w-24 h-24 rounded-full bg-white/5" />

      {/* Top row */}
      <div className="relative flex items-start justify-between gap-2 mb-6">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wider text-white/75 font-medium truncate">
            {bankName}
          </p>
          <p className="text-base font-bold leading-tight truncate mt-0.5">{variant}</p>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {isVerified && (
            <span
              title="Verified card"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/20 text-white"
            >
              <ShieldCheck className="w-3 h-3" /> Verified
            </span>
          )}
          {isDemo && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-400/25 text-amber-100 border border-amber-300/30">
              Demo
            </span>
          )}
        </div>
      </div>

      {/* Masked number or chip placeholder */}
      <div className="relative flex items-center justify-between gap-3 mb-4">
        <div className="w-9 h-6 rounded-md bg-gradient-to-br from-amber-200/80 to-amber-400/60 border border-amber-100/40 flex items-center justify-center">
          <CreditCard className="w-3.5 h-3.5 text-amber-950/70" />
        </div>
        <p className="font-mono text-sm tracking-widest text-white/90 truncate">
          {maskedIdentifier || '•••• •••• •••• ••••'}
        </p>
      </div>

      {/* Bottom row */}
      <div className="relative flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-wider text-white/80 font-semibold">
          {category} CARD
        </span>
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
            isAvailable
              ? 'bg-emerald-400/25 text-emerald-100 border border-emerald-300/30'
              : 'bg-gray-900/40 text-gray-200 border border-white/20'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${isAvailable ? 'bg-emerald-300' : 'bg-gray-400'}`}
          />
          {isAvailable ? 'Available' : 'Paused'}
        </span>
      </div>
    </div>
  );
}
