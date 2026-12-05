import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { walletService } from '../services/walletService';
import type { WalletBalances, WalletTransaction } from '../types/wallet';

interface WalletContextValue {
  balances: WalletBalances;
  totalFunds: number;
  transactions: WalletTransaction[];
  isLoading: boolean;
  topUp: (amount: number) => Promise<WalletTransaction>;
  withdraw: (amount: number) => Promise<WalletTransaction>;
}

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [balances, setBalances] = useState<WalletBalances>({
    available: 0,
    locked: 0,
  });
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      walletService.getBalances(),
      walletService.getTransactions(),
    ])
      .then(([loadedBalances, loadedTxs]) => {
        if (!active) return;
        setBalances(loadedBalances);
        setTransactions(loadedTxs);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const topUp = useCallback(async (amount: number) => {
    const tx = await walletService.simulateTopUp(amount);
    const updatedBalances = await walletService.getBalances();
    setBalances(updatedBalances);
    setTransactions((prev) => [tx, ...prev]);
    return tx;
  }, []);

  const withdraw = useCallback(async (amount: number) => {
    const tx = await walletService.simulateWithdrawal(amount);
    const updatedBalances = await walletService.getBalances();
    setBalances(updatedBalances);
    setTransactions((prev) => [tx, ...prev]);
    return tx;
  }, []);

  const totalFunds = useMemo(
    () => Number((balances.available + balances.locked).toFixed(2)),
    [balances]
  );

  const value = useMemo<WalletContextValue>(
    () => ({
      balances,
      totalFunds,
      transactions,
      isLoading,
      topUp,
      withdraw,
    }),
    [balances, totalFunds, transactions, isLoading, topUp, withdraw]
  );

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return ctx;
}
