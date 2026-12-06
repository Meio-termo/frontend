import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-beige bg-cream/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-olive text-gold shadow-xs">
            <ShieldCheck className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <span className="text-lg font-semibold tracking-tight text-ink">
            Meio-Termo
          </span>
        </Link>

        <nav className="flex items-center gap-3">
          <Link
            to="/explore"
            className="hidden rounded-xl px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-ivory sm:inline-block"
          >
            Explore
          </Link>
          <Link
            to="/metrics"
            className="hidden rounded-xl px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-ivory sm:inline-block"
          >
            Metrics
          </Link>
          {isAuthenticated ? (
            <>
              <Link
                to={user?.role ? '/dashboard' : '/select-role'}
                className="rounded-xl px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-ivory"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-beige bg-ivory px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:border-sage-light"
              >
                <LogOut className="h-4 w-4 text-olive" strokeWidth={1.5} />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-ivory"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-xl bg-olive px-4 py-2 text-sm font-medium text-cream shadow-xs transition-colors hover:bg-olive-secondary"
              >
                Get started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
