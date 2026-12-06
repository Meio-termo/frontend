import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  Scale,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const FAQ_ITEMS = [
  {
    q: 'Can the other party see my secret price?',
    a: 'No. Your secret maximum (as a buyer) or secret minimum (as a seller) is never shown to the other party. In the intended production architecture, prices are encrypted in your browser before submission; in this local demo, private prices are never persisted or shared.',
  },
  {
    q: 'What happens if there is no match?',
    a: 'If the buyer’s maximum and seller’s minimum do not overlap, no deal occurs. Locked demo funds are unlocked, and the system never reveals how close a bid came to the seller’s minimum.',
  },
  {
    q: 'Why is the final price a fair point in the middle?',
    a: 'When your prices overlap, Meio-Termo settles at a fair point in the middle within the 30–70% range of the overlap band so neither side captures the entire surplus unfairly.',
  },
  {
    q: 'Is the deal binding?',
    a: 'Yes. If your sealed offer wins and matches, the resulting agreement is binding. In the intended real implementation, escrow protects the agreed transaction until delivery and inspection complete.',
  },
  {
    q: 'What happens after delivery?',
    a: 'Once the seller submits deliverables in the Deal Room, a 48-hour inspection window begins. The buyer can approve delivery, request a correction, extend inspection once by 48 hours, or open a dispute.',
  },
];

export function HelpPage() {
  const { isAuthenticated } = useAuth();

  const content = (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:p-8">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-olive text-gold">
            <HelpCircle className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <div>
            <span className="text-xs font-medium tracking-widest text-olive uppercase">
              Meio-Termo Guide
            </span>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              How Fair Pricing Works
            </h1>
            <p className="mt-1 text-sm text-sage">
              Type your secret price, and if it overlaps, you meet at a fair
              point in the middle.
            </p>
          </div>
        </div>
      </div>

      {/* Core Sections */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-olive">
            <Lock className="h-4 w-4" strokeWidth={1.5} />
            <h2 className="text-base font-semibold text-ink">
              1. How Confidential Bidding Works
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-sage">
            The buyer enters a secret maximum price, and the seller enters a
            secret minimum price. Neither party ever sees the other&apos;s
            private price.
          </p>
        </div>

        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-olive">
            <Scale className="h-4 w-4" strokeWidth={1.5} />
            <h2 className="text-base font-semibold text-ink">
              2. When a Match Happens
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-sage">
            A match occurs when the buyer&apos;s maximum overlaps with the
            seller&apos;s minimum. The final settlement is a{' '}
            <strong className="text-ink">fair point in the middle</strong>{' '}
            selected within the 30–70% band of that overlap.
          </p>
        </div>

        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-olive">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
            <h2 className="text-base font-semibold text-ink">3. Privacy</h2>
          </div>
          <p className="text-sm leading-relaxed text-sage">
            Only the final settlement price is revealed after a match. Neither
            party can work out the other&apos;s secret price. (Note: this
            frontend runs in local demo mode and does not yet use live FHE
            encryption.)
          </p>
        </div>

        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-olive">
            <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
            <h2 className="text-base font-semibold text-ink">
              4. Binding Deals &amp; Escrow
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-sage">
            If your backed offer wins, the deal is binding. In the intended
            production system, smart-contract escrow protects the agreed
            transaction; in this demo, escrow statuses are simulated locally.
          </p>
        </div>

        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-olive">
            <XCircle className="h-4 w-4" strokeWidth={1.5} />
            <h2 className="text-base font-semibold text-ink">5. No-Deal</h2>
          </div>
          <p className="text-sm leading-relaxed text-sage">
            When prices do not overlap, no deal occurs. The system never reveals
            how close a buyer came to the seller&apos;s minimum.
          </p>
        </div>

        <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-olive">
            <Clock className="h-4 w-4" strokeWidth={1.5} />
            <h2 className="text-base font-semibold text-ink">
              6. Tie-Breaking
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-sage">
            If two bids are equal, the earlier bid wins.
          </p>
        </div>
      </div>

      {/* FAQ */}
      <div className="rounded-2xl border border-beige bg-ivory p-6 shadow-xs sm:p-8">
        <h2 className="mb-4 text-lg font-semibold text-ink">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {FAQ_ITEMS.map((item) => (
            <div
              key={item.q}
              className="rounded-xl border border-beige bg-cream/80 p-4"
            >
              <h3 className="text-sm font-semibold text-ink">{item.q}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-sage">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (isAuthenticated) {
    return <DashboardLayout>{content}</DashboardLayout>;
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />
      <main className="px-4 py-10 sm:px-6">{content}</main>
    </div>
  );
}
