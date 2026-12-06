import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AgentDrawer } from './components/AgentDrawer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { MarketplaceProvider } from './context/MarketplaceContext';
import { WalletProvider } from './context/WalletContext';
import { AgentPermissionsPage } from './pages/AgentPermissionsPage';
import { CreateListingPage } from './pages/CreateListingPage';
import { DashboardPage } from './pages/DashboardPage';
import { DealRoomPage } from './pages/DealRoomPage';
import { DeliverablesPage } from './pages/DeliverablesPage';
import { ExplorePage } from './pages/ExplorePage';
import { HelpPage } from './pages/HelpPage';
import { IncomingBidsPage } from './pages/IncomingBidsPage';
import { LandingPage } from './pages/LandingPage';
import { ListingDetailsPage } from './pages/ListingDetailsPage';
import { LoginPage } from './pages/LoginPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { MatchingResultsPage } from './pages/MatchingResultsPage';
import { MyBidsPage } from './pages/MyBidsPage';
import { MyDealsPage } from './pages/MyDealsPage';
import { MyListingsPage } from './pages/MyListingsPage';
import { MyTicketsPage } from './pages/MyTicketsPage';
import { NegotiationsPage } from './pages/NegotiationsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { PlaceBidPage } from './pages/PlaceBidPage';
import { PublicListingDetailPage } from './pages/PublicListingDetailPage';
import { PublicMetricsPage } from './pages/PublicMetricsPage';
import { ReportProblemPage } from './pages/ReportProblemPage';
import { ReputationPage } from './pages/ReputationPage';
import { RoleSelectionPage } from './pages/RoleSelectionPage';
import { SettingsPage } from './pages/SettingsPage';
import { SignUpPage } from './pages/SignUpPage';
import { TicketDetailPage } from './pages/TicketDetailPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { UserProfilePage } from './pages/UserProfilePage';
import { VerifyIdentityPage } from './pages/VerifyIdentityPage';
import { WalletPage } from './pages/WalletPage';

export function App() {
  return (
    <AuthProvider>
      <MarketplaceProvider>
        <WalletProvider>
          <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/metrics" element={<PublicMetricsPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/l/:id" element={<PublicListingDetailPage />} />
            <Route path="/u/:addr" element={<UserProfilePage />} />
            <Route
              path="/l/:id/bid"
              element={
                <ProtectedRoute requireRole allowedRoles={['buyer']}>
                  <PlaceBidPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/verify"
              element={
                <ProtectedRoute requireRole>
                  <VerifyIdentityPage />
                </ProtectedRoute>
              }
            />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/select-role"
              element={
                <ProtectedRoute>
                  <RoleSelectionPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute requireRole>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/marketplace"
              element={
                <ProtectedRoute requireRole allowedRoles={['buyer']}>
                  <MarketplacePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/marketplace/:id"
              element={
                <ProtectedRoute requireRole allowedRoles={['buyer']}>
                  <ListingDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/my-bids"
              element={
                <ProtectedRoute requireRole allowedRoles={['buyer']}>
                  <MyBidsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/my-listings"
              element={
                <ProtectedRoute requireRole allowedRoles={['seller']}>
                  <MyListingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/listings/new"
              element={
                <ProtectedRoute requireRole allowedRoles={['seller']}>
                  <CreateListingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/listings/:id/edit"
              element={
                <ProtectedRoute requireRole allowedRoles={['seller']}>
                  <CreateListingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/incoming-bids"
              element={
                <ProtectedRoute requireRole allowedRoles={['seller']}>
                  <IncomingBidsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/deliverables"
              element={
                <ProtectedRoute requireRole allowedRoles={['seller']}>
                  <DeliverablesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/deals"
              element={
                <ProtectedRoute requireRole>
                  <MyDealsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/reputation"
              element={
                <ProtectedRoute requireRole>
                  <ReputationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute requireRole>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/negotiations"
              element={
                <ProtectedRoute requireRole>
                  <NegotiationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/matching/:id"
              element={
                <ProtectedRoute requireRole>
                  <MatchingResultsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/deal-room/:id"
              element={
                <ProtectedRoute requireRole>
                  <DealRoomPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/transactions"
              element={
                <ProtectedRoute requireRole>
                  <TransactionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/wallet"
              element={
                <ProtectedRoute requireRole>
                  <WalletPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/settings"
              element={
                <ProtectedRoute requireRole>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings/agent"
              element={
                <ProtectedRoute requireRole>
                  <AgentPermissionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/support"
              element={
                <ProtectedRoute requireRole>
                  <MyTicketsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/support/new"
              element={
                <ProtectedRoute requireRole>
                  <ReportProblemPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/support/:id"
              element={
                <ProtectedRoute requireRole>
                  <TicketDetailPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <AgentDrawer />
        </BrowserRouter>
        </WalletProvider>
      </MarketplaceProvider>
    </AuthProvider>
  );
}

export default App;
