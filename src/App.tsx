import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CreditCard, Handshake, Settings } from 'lucide-react';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { MarketplaceProvider } from './context/MarketplaceContext';
import { WalletProvider } from './context/WalletContext';
import { CreateListingPage } from './pages/CreateListingPage';
import { DashboardPage } from './pages/DashboardPage';
import { DashboardPlaceholderPage } from './pages/DashboardPlaceholderPage';
import { LandingPage } from './pages/LandingPage';
import { ListingDetailsPage } from './pages/ListingDetailsPage';
import { LoginPage } from './pages/LoginPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { RoleSelectionPage } from './pages/RoleSelectionPage';
import { SignUpPage } from './pages/SignUpPage';
import { WalletPage } from './pages/WalletPage';

export function App() {
  return (
    <AuthProvider>
      <MarketplaceProvider>
        <WalletProvider>
          <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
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
                <ProtectedRoute requireRole>
                  <MarketplacePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/marketplace/:id"
              element={
                <ProtectedRoute requireRole>
                  <ListingDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/listings/new"
              element={
                <ProtectedRoute requireRole>
                  <CreateListingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/listings/:id/edit"
              element={
                <ProtectedRoute requireRole>
                  <CreateListingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/negotiations"
              element={
                <ProtectedRoute requireRole>
                  <DashboardPlaceholderPage
                    title="My Negotiations"
                    description="Review active terms, milestones, and counterparty proposals."
                    icon={Handshake}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/transactions"
              element={
                <ProtectedRoute requireRole>
                  <DashboardPlaceholderPage
                    title="Transactions"
                    description="Track settlement history, invoices, and payment statuses."
                    icon={CreditCard}
                  />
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
                  <DashboardPlaceholderPage
                    title="Settings"
                    description="Manage your account preferences, notifications, and profile."
                    icon={Settings}
                  />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        </WalletProvider>
      </MarketplaceProvider>
    </AuthProvider>
  );
}

export default App;
