import {
  INITIAL_WALLET_BALANCES,
  INITIAL_WALLET_TRANSACTIONS,
} from '../data/walletDemoData';
import type {
  WalletBalances,
  WalletServiceInterface,
  WalletTransaction,
} from '../types/wallet';

const BALANCES_KEY = 'meio_termo_demo_wallet_balances';
const TRANSACTIONS_KEY = 'meio_termo_demo_wallet_transactions';

const delay = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Mock wallet service for local demo interactions.
 * Replace with real backend / blockchain settlement service later.
 */
class MockWalletService implements WalletServiceInterface {
  private readBalances(): WalletBalances {
    try {
      const raw = localStorage.getItem(BALANCES_KEY);
      return raw ? (JSON.parse(raw) as WalletBalances) : INITIAL_WALLET_BALANCES;
    } catch {
      return INITIAL_WALLET_BALANCES;
    }
  }

  private writeBalances(balances: WalletBalances): void {
    localStorage.setItem(BALANCES_KEY, JSON.stringify(balances));
  }

  private readTransactions(): WalletTransaction[] {
    try {
      const raw = localStorage.getItem(TRANSACTIONS_KEY);
      return raw
        ? (JSON.parse(raw) as WalletTransaction[])
        : INITIAL_WALLET_TRANSACTIONS;
    } catch {
      return INITIAL_WALLET_TRANSACTIONS;
    }
  }

  private writeTransactions(txs: WalletTransaction[]): void {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(txs));
  }

  async getBalances(): Promise<WalletBalances> {
    await delay(100);
    return this.readBalances();
  }

  async getTransactions(): Promise<WalletTransaction[]> {
    await delay(100);
    return this.readTransactions();
  }

  async simulateTopUp(amount: number): Promise<WalletTransaction> {
    await delay(700);
    const balances = this.readBalances();
    const updatedBalances: WalletBalances = {
      ...balances,
      available: Number((balances.available + amount).toFixed(2)),
    };
    this.writeBalances(updatedBalances);

    const tx: WalletTransaction = {
      id: `tx-demo-${Date.now()}`,
      type: 'Deposit',
      amount,
      status: 'Completed',
      date: new Date().toISOString(),
      description: 'Simulated demo top-up (USDG)',
      isDemo: true,
    };

    const txs = this.readTransactions();
    this.writeTransactions([tx, ...txs]);
    return tx;
  }

  async simulateWithdrawal(amount: number): Promise<WalletTransaction> {
    await delay(700);
    const balances = this.readBalances();
    if (amount > balances.available) {
      throw new Error('Insufficient available USDG balance.');
    }

    const updatedBalances: WalletBalances = {
      ...balances,
      available: Number((balances.available - amount).toFixed(2)),
    };
    this.writeBalances(updatedBalances);

    const tx: WalletTransaction = {
      id: `tx-demo-${Date.now()}`,
      type: 'Withdrawal',
      amount,
      status: 'Completed',
      date: new Date().toISOString(),
      description: 'Simulated demo withdrawal (USDG)',
      isDemo: true,
    };

    const txs = this.readTransactions();
    this.writeTransactions([tx, ...txs]);
    return tx;
  }
}

export const walletService: WalletServiceInterface = new MockWalletService();
