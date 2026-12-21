import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Search, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { authApi } from '../../api/auth';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

export default function OnboardingPage() {
  const [selected, setSelected] = useState<'has_card' | 'no_card' | null>(null);
  const [loading, setLoading] = useState(false);
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const handleContinue = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      const response = await authApi.completeOnboarding({ hasCard: selected === 'has_card' });
      updateUser(response.data);
      toast.success('Welcome to DiscountBridge!');
      navigate('/dashboard', { replace: true });
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 dark:from-gray-950 dark:via-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-accent-500 rounded-2xl mb-4">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Welcome, {user?.fullName?.split(' ')[0]}! 🎉
          </h1>
          <p className="text-white/70">
            Tell us how you'd like to get started
          </p>
        </div>

        {/* Options */}
        <div className="space-y-4 mb-8">
          <button
            onClick={() => setSelected('has_card')}
            className={`w-full text-left p-5 rounded-2xl border-2 transition-all ${
              selected === 'has_card'
                ? 'border-accent-400 bg-white dark:bg-gray-900'
                : 'border-white/20 bg-white/5 hover:bg-white/10'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                selected === 'has_card' ? 'bg-primary-900' : 'bg-white/10'
              }`}>
                <CreditCard className={`w-6 h-6 ${selected === 'has_card' ? 'text-white' : 'text-white/70'}`} />
              </div>
              <div>
                <h3 className={`font-semibold mb-1 ${selected === 'has_card' ? 'text-gray-900 dark:text-white' : 'text-white'}`}>
                  I have a credit card
                </h3>
                <p className={`text-sm leading-relaxed ${selected === 'has_card' ? 'text-gray-600 dark:text-gray-400' : 'text-white/60'}`}>
                  Add your eligible cards, receive matching requests, earn commissions, and also raise your own requests.
                </p>
              </div>
              {selected === 'has_card' && (
                <CheckCircle className="w-5 h-5 text-accent-500 flex-shrink-0 mt-0.5" />
              )}
            </div>
          </button>

          <button
            onClick={() => setSelected('no_card')}
            className={`w-full text-left p-5 rounded-2xl border-2 transition-all ${
              selected === 'no_card'
                ? 'border-accent-400 bg-white dark:bg-gray-900'
                : 'border-white/20 bg-white/5 hover:bg-white/10'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                selected === 'no_card' ? 'bg-primary-900' : 'bg-white/10'
              }`}>
                <Search className={`w-6 h-6 ${selected === 'no_card' ? 'text-white' : 'text-white/70'}`} />
              </div>
              <div>
                <h3 className={`font-semibold mb-1 ${selected === 'no_card' ? 'text-gray-900 dark:text-white' : 'text-white'}`}>
                  I don't have a credit card
                </h3>
                <p className={`text-sm leading-relaxed ${selected === 'no_card' ? 'text-gray-600 dark:text-gray-400' : 'text-white/60'}`}>
                  Search for available card benefits, raise discount requests, save money on purchases. Add cards later anytime.
                </p>
              </div>
              {selected === 'no_card' && (
                <CheckCircle className="w-5 h-5 text-accent-500 flex-shrink-0 mt-0.5" />
              )}
            </div>
          </button>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleContinue}
            disabled={!selected || loading}
            className="flex-1 btn-accent py-3 text-base"
          >
            {loading ? <LoadingSpinner size="sm" /> : (
              <>Continue <ArrowRight className="w-5 h-5" /></>
            )}
          </button>
          <button
            onClick={async () => {
              setLoading(true);
              try {
                const response = await authApi.completeOnboarding({ hasCard: false });
                updateUser(response.data);
                navigate('/dashboard', { replace: true });
              } catch {
                navigate('/dashboard', { replace: true });
              } finally {
                setLoading(false);
              }
            }}
            className="px-5 py-3 text-sm text-white/70 hover:text-white border border-white/20 rounded-xl transition-colors"
          >
            Skip for now
          </button>
        </div>

        <p className="text-center text-xs text-white/40 mt-6">
          You can always change these settings later from your profile.
        </p>
      </div>
    </div>
  );
}
