import type { WalletBalances, WalletTransaction } from '../types/wallet';

export const INITIAL_WALLET_BALANCES: WalletBalances = {
  available: 12500.0,
  locked: 3200.0,
};

export const INITIAL_WALLET_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'tx-demo-101',
    type: 'Deposit',
    amount: 10000,
    status: 'Completed',
    date: '2026-12-03T14:20:00.000Z',
    description: 'Demo top-up (USDG)',
    isDemo: true,
  },
  {
    id: 'tx-demo-102',
    type: 'Escrow',
    amount: 3200,
    status: 'Pending',
    date: '2026-12-04T09:15:00.000Z',
    description: 'Milestone hold — Enterprise SaaS License (Demo)',
    isDemo: true,
  },
  {
    id: 'tx-demo-103',
    type: 'Deposit',
    amount: 6500,
    status: 'Completed',
    date: '2026-11-29T16:40:00.000Z',
    description: 'Demo top-up (USDG)',
    isDemo: true,
  },
  {
    id: 'tx-demo-104',
    type: 'Withdrawal',
    amount: 800,
    status: 'Completed',
    date: '2026-11-25T11:05:00.000Z',
    description: 'Demo withdrawal (USDG)',
    isDemo: true,
  },
];
