import type { LucideIcon } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EmptyState } from '../components/EmptyState';

interface DashboardPlaceholderPageProps {
  title: string;
  description: string;
  icon: LucideIcon;
}

export function DashboardPlaceholderPage({
  title,
  description,
  icon,
}: DashboardPlaceholderPageProps) {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <p className="text-xs font-medium tracking-widest text-olive uppercase">
            Meio-Termo Workspace
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
            {title}
          </h1>
          <p className="mt-1 text-sm text-sage">{description}</p>
        </div>

        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <EmptyState
            icon={icon}
            title={`${title} is coming soon`}
            description="This section is part of the next release and will connect to live workspace workflows."
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
