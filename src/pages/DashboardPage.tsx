import { DashboardLayout } from '../components/DashboardLayout';
import { BuyerDashboard } from '../components/dashboard/BuyerDashboard';
import { SellerDashboard } from '../components/dashboard/SellerDashboard';
import { useAuth } from '../context/AuthContext';

export function DashboardPage() {
  const { user } = useAuth();
  const displayName = user?.name ?? 'User';

  return (
    <DashboardLayout>
      {user?.role === 'seller' ? (
        <SellerDashboard userName={displayName} />
      ) : (
        <BuyerDashboard userName={displayName} />
      )}
    </DashboardLayout>
  );
}
