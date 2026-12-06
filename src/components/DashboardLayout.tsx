import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  Award,
  Bell,
  Briefcase,
  CreditCard,
  Gavel,
  Handshake,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  ListChecks,
  LogOut,
  Menu,
  PackageCheck,
  PlusSquare,
  Settings,
  ShieldCheck,
  Store,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services/notificationService';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const BUYER_NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/marketplace', label: 'Marketplace', icon: Store },
  { to: '/dashboard/my-bids', label: 'My Bids', icon: Gavel },
  { to: '/dashboard/negotiations', label: 'My Negotiations', icon: Handshake },
  { to: '/dashboard/deals', label: 'My Deals', icon: Briefcase },
  { to: '/dashboard/wallet', label: 'Wallet', icon: Wallet },
  { to: '/dashboard/transactions', label: 'Transactions', icon: CreditCard },
  { to: '/dashboard/reputation', label: 'Reputation', icon: Award },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/support', label: 'Support', icon: LifeBuoy },
  { to: '/help', label: 'Help', icon: HelpCircle },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

const SELLER_NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/my-listings', label: 'My Listings', icon: ListChecks },
  { to: '/dashboard/listings/new', label: 'Create Listing', icon: PlusSquare },
  { to: '/dashboard/incoming-bids', label: 'Incoming Bids', icon: Inbox },
  { to: '/dashboard/negotiations', label: 'My Negotiations', icon: Handshake },
  { to: '/dashboard/deals', label: 'My Deals', icon: Briefcase },
  { to: '/dashboard/deliverables', label: 'Deliverables', icon: PackageCheck },
  { to: '/dashboard/wallet', label: 'Wallet', icon: Wallet },
  { to: '/dashboard/transactions', label: 'Transactions', icon: CreditCard },
  { to: '/dashboard/reputation', label: 'Reputation', icon: Award },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/support', label: 'Support', icon: LifeBuoy },
  { to: '/help', label: 'Help', icon: HelpCircle },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user || !user.role) return;
    let active = true;
    notificationService
      .getNotifications(user.id, user.role)
      .then((list) => {
        if (active) {
          setUnreadCount(list.filter((n) => !n.read).length);
        }
      });
    return () => {
      active = false;
    };
  }, [user]);

  const navItems = user?.role === 'seller' ? SELLER_NAV_ITEMS : BUYER_NAV_ITEMS;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-olive p-5 text-cream">
      <div>
        <Link to="/" className="flex items-center gap-2.5 px-2 py-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-olive-secondary text-gold">
            <ShieldCheck className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <span className="text-lg font-semibold tracking-tight text-cream">
            Meio-Termo
          </span>
        </Link>

        <div className="mt-6 rounded-xl border border-white/10 bg-olive-secondary/60 px-3.5 py-3">
          <p className="truncate text-sm font-medium text-cream">{user?.name}</p>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-xs font-medium tracking-wider text-gold uppercase">
              {user?.role}
            </span>
            <Link
              to="/select-role"
              className="inline-flex items-center gap-1 text-xs text-ivory/80 hover:text-cream"
            >
              <ArrowLeftRight className="h-3 w-3" strokeWidth={1.5} />
              Switch
            </Link>
          </div>
        </div>

        <nav className="mt-6 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-olive-secondary text-gold ring-1 ring-gold/40'
                      : 'text-ivory/80 hover:bg-olive-secondary/50 hover:text-cream'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span className="flex-1">{item.label}</span>
                {item.to === '/notifications' && unreadCount > 0 && (
                  <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-semibold text-olive">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-6 flex w-full items-center gap-3 rounded-xl border border-white/15 bg-olive-secondary/40 px-3.5 py-2.5 text-sm font-medium text-ivory/90 transition-colors hover:border-gold/50 hover:text-cream"
      >
        <LogOut className="h-4 w-4 text-gold" strokeWidth={1.5} />
        <span>Sign out</span>
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-ivory/80 hover:text-cream"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-beige bg-cream/90 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-xl bg-olive p-2 text-cream"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <span className="text-base font-semibold text-ink">Meio-Termo</span>
          <div className="w-9" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
