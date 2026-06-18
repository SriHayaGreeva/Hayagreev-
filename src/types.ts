export type BudgetBucket = 'Needs' | 'Wants' | 'Savings' | 'Income' | 'Exclusion';

export interface CategorySpec {
  id: string;
  name: string;
  bucket: BudgetBucket;
  defaultBank?: 'DIB' | 'Mawarid' | 'SBI' | 'HDFC' | 'Cash' | 'Other';
  icon: string;
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  monthKey: string; // e.g., "Jan 2026"
  category: string; // matches CategorySpec.id or custom
  amount: number; // always positive in transaction log
  currency?: string; // specific transaction currency (INR, AED, USD, EUR)
  isExpense: boolean; // distinguishing credit (+) vs debit (-)
  merchant?: string;
  bankName?: string;
  notes?: string;
  isAutoParsed?: boolean;
  smsSource?: string;
  isRecurring?: boolean;
}

export interface MonthlySummary {
  monthKey: string;
  income: number;
  needs: number;
  wants: number;
  savings: number;
  unclassified: number;
}
