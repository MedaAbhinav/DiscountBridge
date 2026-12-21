import { Construction } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';

interface PlaceholderPageProps {
  title: string;
  description?: string;
  phase?: string;
}

export default function PlaceholderPage({ title, description, phase }: PlaceholderPageProps) {
  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="w-16 h-16 bg-primary-900/10 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Construction className="w-8 h-8 text-primary-900 dark:text-accent-400" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">{title}</h1>
        {description && (
          <p className="text-gray-500 dark:text-gray-400 mb-4">{description}</p>
        )}
        {phase && (
          <span className="badge-info">Scheduled: {phase}</span>
        )}
      </div>
    </AppLayout>
  );
}
