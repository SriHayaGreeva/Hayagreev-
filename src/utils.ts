import { Transaction, MonthlySummary, CategorySpec } from "./types";
import { CATEGORIES_LIST } from "./categoriesData";

export function formatCurrency(amount: number, currency: string = "INR"): string {
  const normCurr = (currency || "INR").trim().toUpperCase();
  if (normCurr === "AED" || normCurr === "DHS") {
    return `AED ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  if (normCurr === "USD" || normCurr === "DOLLAR" || normCurr === "$") {
    return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  if (normCurr === "EUR" || normCurr === "EURO" || normCurr === "€") {
    return `€${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatMonthYear(monthKey: string): string {
  return monthKey;
}

export interface BankSmsTemplate {
  bankName: string;
  sender: string;
  smsText: string;
  description: string;
}

export const SIMULATED_SMS_TEMPLATES: BankSmsTemplate[] = [
  {
    bankName: "DIB",
    sender: "DIB-ALERT",
    smsText: "Transaction Alert: Your DIB Credit Card xx6442 was debited for AED 2,350.00 on 12-Jun-2026 at LULU HYPERMARKET. Avl limit AED 15,200.00.",
    description: "DIB CC Purchase at Lulu Hypermarket (Groceries)"
  },
  {
    bankName: "Mawarid",
    sender: "Mawarid-CC",
    smsText: "Mawarid Finance CC Purchase info: Card ending 9012 spent AED 356.50 on 10-Jun-2026 at ADNOC Petrol, Abu Dhabi. Thank you.",
    description: "Mawarid Card fuel charge (FUel CAr Exp)"
  },
  {
    bankName: "HDFC",
    sender: "HDFC-NRE",
    smsText: "HDFC Bank Alert: Rs. 9,364.00 debited from A/C x4091 on 01-Jun-2026 for Personal Loan EMI. Ref No: 99182.",
    description: "HDFC NRE loan debit (Personal Loan)"
  },
  {
    bankName: "SBI",
    sender: "SBI-NRE",
    smsText: "SBI NRE Account x8821 credited with INR 31,053.00 on 28-May-2026 by monthly salary remittance. Available bal INR 1,45,210.00.",
    description: "SBI NRE international salary remittance"
  },
  {
    bankName: "Other",
    sender: "CHASE-USD",
    smsText: "Chase Card Alert: Spent $85.00 USD at Amazon.com on 12-Jun-2026. Avl Bal $4,220.",
    description: "Chase US Dollar spend ($) at Amazon"
  },
  {
    bankName: "Other",
    sender: "HSBC-EUR",
    smsText: "HSBC Bank: Euro 152.00 spent on your card ending 1004 on 11-Jun-2026 at Paris Cafe. Bal EUR 2,450.00.",
    description: "HSBC Euro (€) Café purchase"
  },
  {
    bankName: "Other",
    sender: "MAM-CHIT",
    smsText: "Dear partner, Chit payment of Rs. 2,025.00 is successfully collected for Chit Mamaiah on 15-Jun-2026. Txn ID CH891223.",
    description: "Chit Mamaiah collection text message"
  },
  {
    bankName: "Other",
    sender: "FAMILY-EDU",
    smsText: "Paid Tution Fee of Rs. 4,500.00 on 05-Jun-2026 to Scholar Academy via UPI x918. Bal Rs 12,042.",
    description: "Tuition Center fee payment via mobile"
  },
  {
    bankName: "Other",
    sender: "RENT-ALERT",
    smsText: "Rent payment AED 13,200 credited to Al Ghurair Properties on 01-Jun-2026 for Flat 402.",
    description: "Direct Rent debit confirmation"
  }
];

export function calculateMonthlySummary(transactions: Transaction[], monthKey: string): MonthlySummary {
  let income = 0;
  let needs = 0;
  let wants = 0;
  let savings = 0;
  let unclassified = 0;

  const monthTx = transactions.filter(t => t.monthKey === monthKey);

  monthTx.forEach(t => {
    const cat = CATEGORIES_LIST.find(c => c.id === t.category);
    if (!t.isExpense) {
      if (t.category === "salary" || t.category === "given_hndloan_recvd") {
        income += t.amount;
      } else {
        // refunds or negative expenses subtract from active totals or add to income
        income += t.amount;
      }
      return;
    }

    // Expense processing
    const bucket = cat ? cat.bucket : "Wants";
    switch (bucket) {
      case "Income":
        // Usually income transactions are handled above (not expense), but custom cases
        income -= t.amount; 
        break;
      case "Needs":
        needs += t.amount;
        break;
      case "Wants":
        wants += t.amount;
        break;
      case "Savings":
        savings += t.amount;
        break;
      default:
        unclassified += t.amount;
        break;
    }
  });

  return {
    monthKey,
    income,
    needs,
    wants,
    savings,
    unclassified
  };
}

// Generate an automated breakdown graph with optimal 50-30-20 recommendations
export function getBudgetBreakdownGuideline(income: number) {
  return {
    needs: income * 0.50,
    wants: income * 0.30,
    savings: income * 0.20
  };
}
