import { Link } from 'react-router-dom';
import {
  Zap, ArrowRight, CreditCard, TrendingUp, Users, Shield,
  CheckCircle, Star, Sun, Moon, ChevronRight
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const steps = [
  {
    step: '01',
    title: 'Find a Discount',
    description: "Spot a bank card offer on Amazon, Flipkart, or Myntra that you can't use because you don't have that card.",
  },
  {
    step: '02',
    title: 'Raise a Request',
    description: 'Open DiscountBridge and submit a request specifying the bank, card type, and product details.',
  },
  {
    step: '03',
    title: 'Get Matched',
    description: 'Our smart engine instantly notifies eligible cardholders who have that exact card and are available.',
  },
  {
    step: '04',
    title: 'Save and Earn',
    description: 'Complete the test payment, the cardholder earns a commission, and you save on your purchase.',
  },
];

const features = [
  { icon: Shield, title: 'Secure by Design', desc: 'Zero real card credentials collected. JWT-secured sessions. Atomic transactions.' },
  { icon: TrendingUp, title: 'Transparent Commissions', desc: 'You always see the full cost breakdown before confirming. No hidden charges.' },
  { icon: Users, title: 'Smart Matching', desc: 'Only eligible cardholders are notified. No spam, no unrelated requests.' },
  { icon: Zap, title: 'Real-Time Updates', desc: 'WebSocket-powered live notifications keep everyone in sync instantly.' },
];

const banks = ['HDFC Bank', 'ICICI Bank', 'SBI Card', 'Axis Bank', 'Kotak Mahindra Bank'];

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Nav */}
      <nav className="sticky top-0 z-40 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-accent-500 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-900 dark:text-white">DiscountBridge</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <Link to="/login" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary-900 dark:hover:text-white transition-colors">
              Sign in
            </Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-4">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 md:py-28 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm font-medium text-white/90 mb-6">
            <Star className="w-3.5 h-3.5 text-accent-400" />
            B.Tech CSE Final Year Project — JNTUA Pulivendula
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
            Share Your Benefits,
            <br />
            <span className="text-accent-400">Save Together</span>
          </h1>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10">
            Connect with cardholders who have the bank credit card discounts you need.
            Save money on purchases, earn commissions by sharing your card benefits.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-accent text-base px-8 py-3">
              Start Saving Now <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/cards/search" className="btn-secondary bg-white/10 border-white/20 text-white hover:bg-white/20 text-base px-8 py-3">
              Browse Cards <ChevronRight className="w-5 h-5" />
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
            {[
              { value: '25+', label: 'Demo Cards' },
              { value: '5', label: 'Banks' },
              { value: '100%', label: 'Secure' },
            ].map(({ value, label }) => (
              <div key={label}>
                <div className="text-3xl font-bold text-accent-400">{value}</div>
                <div className="text-sm text-white/60 mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">How DiscountBridge Works</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              A four-step process that connects discount seekers with eligible cardholders.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map(({ step, title, description }) => (
              <div key={step} className="card p-6">
                <div className="text-4xl font-black text-primary-900/10 dark:text-white/10 mb-4">{step}</div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported banks */}
      <section className="py-16 bg-white dark:bg-gray-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Supported Banks</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Starting with India's top credit card issuers</p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {banks.map((bank) => (
              <div key={bank} className="flex items-center gap-2 px-5 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl">
                <CreditCard className="w-4 h-4 text-primary-900 dark:text-accent-400" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{bank}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Built for Trust and Security</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              Every interaction is secured, verified, and transparent.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-6 flex gap-4">
                <div className="w-10 h-10 bg-primary-900/10 dark:bg-accent-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-primary-900 dark:text-accent-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary-900 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Bridge the Discount Gap?</h2>
          <p className="text-white/70 mb-8 max-w-lg mx-auto">
            Join DiscountBridge, add your eligible cards or raise your first request today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-accent text-base px-8 py-3">
              Create Account <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/login" className="btn-secondary bg-white/10 border-white/20 text-white hover:bg-white/20 text-base px-8 py-3">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-black py-10 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-6 h-6 bg-accent-500 rounded-md flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-white">DiscountBridge</span>
        </div>
        <p className="text-gray-500 text-sm mb-2">Share Your Benefits, Save Together</p>
        <p className="text-gray-600 text-xs">
          B.Tech CSE Final Year Project — JNTUA College of Engineering, Pulivendula
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs text-gray-600">
          {['M. Abhinav', 'S. Saiteja', 'Zishan Md', 'Y. Naga Jyothi', 'S. Ruksana'].map((name) => (
            <span key={name} className="flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-accent-600" /> {name}
            </span>
          ))}
        </div>
        <p className="mt-6 text-gray-700 text-xs">© {new Date().getFullYear()} DiscountBridge. For educational purposes.</p>
      </footer>
    </div>
  );
}
