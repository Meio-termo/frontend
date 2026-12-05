export type WalletTransactionType = 'Deposit' | 'Withdrawal' | 'Escrow';

export type WalletTransactionStatus = 'Pending' | 'Completed' | 'Failed';

export interface WalletTransaction {
  id: string;
  type: WalletTransactionType;
  amount: number;
  status: WalletTransactionStatus;
  date: string;
  description: string;
  isDemo: true;
}

export interface WalletBalances {
  available: number;
  locked: number;
}

export interface WalletServiceInterface {
  getBalances(): Promise<WalletBalances>;
  getTransactions(): Promise<WalletTransaction[]>;
  simulateTopUp(amount: number): Promise<WalletTransaction>;
  simulateWithdrawal(amount: number): Promise<WalletTransaction>;
}
