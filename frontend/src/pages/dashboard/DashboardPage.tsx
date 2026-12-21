import { Link } from 'react-router-dom';
import {
  TrendingDown, TrendingUp, CreditCard, Clock,
  PlusCircle, Search, ArrowRight, Bell, Activity
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import AppLayout from '../../layouts/AppLayout';

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ElementType;
  color: string;
  sub?: string;
}

function StatCard({ label, value, icon: Icon, color, sub }: StatCardProps) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{sub}</p>}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const firstName = user?.fullName?.split(' ')[0] ?? 'there';
  const isNewUser = true; // Will be false once real data loads

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Welcome */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Hello, {firstName}! 👋
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/cards/search" className="btn-secondary text-sm">
              <Search className="w-4 h-4" /> Find Cards
            </Link>
            <Link to="/requests/raise" className="btn-primary text-sm">
              <PlusCircle className="w-4 h-4" /> Raise Request
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Savings"
            value={isNewUser ? '₹0' : '₹2,100'}
            icon={TrendingDown}
            color="bg-accent-500"
            sub="Lifetime savings"
          />
          <StatCard
            label="Total Earnings"
            value={isNewUser ? '₹0' : '₹600'}
            icon={TrendingUp}
            color="bg-primary-900"
            sub="Commissions earned"
          />
          <StatCard
            label="My Cards"
            value="0"
            icon={CreditCard}
            color="bg-blue-500"
            sub="Active cards"
          />
          <StatCard
            label="Active Requests"
            value="0"
            icon={Clock}
            color="bg-purple-500"
            sub="Pending"
          />
        </div>

        {/* Quick actions + empty state */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick actions */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary-900 dark:text-accent-400" />
              Quick Actions
            </h2>
            <div className="space-y-2">
              {[
                { to: '/requests/raise', icon: PlusCircle, label: 'Raise Discount Request', color: 'text-accent-500' },
                { to: '/cards/search', icon: Search, label: 'Search Available Cards', color: 'text-blue-500' },
                { to: '/cards', icon: CreditCard, label: 'Add My Card', color: 'text-purple-500' },
                { to: '/notifications', icon: Bell, label: 'View Notifications', color: 'text-orange-500' },
              ].map(({ to, icon: Icon, label, color }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${color}`} />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors" />
                </Link>
              ))}
            </div>
          </div>

          {/* Recent activity */}
          <div className="card p-5 lg:col-span-2">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary-900 dark:text-accent-400" />
              Recent Activity
            </h2>
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                <Activity className="w-7 h-7 text-gray-400" />
              </div>
              <p className="text-gray-500 dark:text-gray-400 font-medium mb-1">No activity yet</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 max-w-xs">
                Your transactions and requests will appear here once you get started.
              </p>
              <Link to="/requests/raise" className="btn-primary text-sm mt-5">
                <PlusCircle className="w-4 h-4" /> Raise Your First Request
              </Link>
            </div>
          </div>
        </div>

        {/* Get started prompt for new users */}
        {isNewUser && (
          <div className="card p-6 bg-gradient-to-r from-primary-900 to-primary-700 dark:from-gray-800 dark:to-gray-900 border-primary-800">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-white mb-1">Complete your profile</h3>
                <p className="text-white/70 text-sm">
                  Add your eligible credit cards to start receiving requests and earn commissions.
                </p>
              </div>
              <div className="flex gap-3 flex-shrink-0">
                <Link to="/cards" className="btn-secondary bg-white/10 border-white/20 text-white hover:bg-white/20 text-sm whitespace-nowrap">
                  <CreditCard className="w-4 h-4" /> Add Card
                </Link>
                <Link to="/cards/search" className="btn-accent text-sm whitespace-nowrap">
                  <Search className="w-4 h-4" /> Find Discounts
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
