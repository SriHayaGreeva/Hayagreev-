import { CategorySpec } from "./types";

export const CATEGORIES_LIST: CategorySpec[] = [
  { id: "salary", name: "Salary", bucket: "Income", icon: "TrendingUp", defaultBank: "Other" },
  { id: "personal_loan", name: "Personal Loan", bucket: "Needs", icon: "Percent", defaultBank: "Other" },
  { id: "school_fee", name: "School Fee", bucket: "Needs", icon: "GraduationCap", defaultBank: "Other" },
  { id: "tution_fee", name: "Tution Fee", bucket: "Needs", icon: "BookOpen", defaultBank: "Other" },
  { id: "music_fee", name: "Music Fee", bucket: "Wants", icon: "Music", defaultBank: "Other" },
  { id: "rent", name: "Rent", bucket: "Needs", icon: "Home", defaultBank: "Other" },
  { id: "house_hold_exp", name: "House Hold Exp", bucket: "Needs", icon: "HomeSub", defaultBank: "Other" },
  { id: "utilities", name: "Utilities", bucket: "Needs", icon: "Zap", defaultBank: "Other" },
  { id: "groceries", name: "Groceries", bucket: "Needs", icon: "ShoppingBag", defaultBank: "Other" },
  { id: "monthly_term_insurance", name: "Monthy Term Insurance", bucket: "Needs", icon: "ShieldAlert", defaultBank: "Other" },
  { id: "house_india_exp", name: "House India Exp", bucket: "Needs", icon: "Milestone", defaultBank: "Other" },
  { id: "fuel_car_exp", name: "FUel CAr Exp", bucket: "Needs", icon: "Car", defaultBank: "Other" },
  { id: "clothing_hotel_misc", name: "Clothing-Hotel-Misc", bucket: "Wants", icon: "Shirt", defaultBank: "Other" },
  { id: "health_care", name: "Health Care", bucket: "Needs", icon: "HeartPulse", defaultBank: "Other" },
  { id: "hdfc_nre", name: "HDFC NRE", bucket: "Savings", icon: "TrendingUp", defaultBank: "HDFC" },
  { id: "sbi_nre", name: "SBI NRE", bucket: "Savings", icon: "TrendingUp", defaultBank: "SBI" },
  { id: "to_swetha_ind_acnt", name: "To Swetha IND Acnt", bucket: "Needs", icon: "ArrowRightLeft", defaultBank: "Other" },
  { id: "any_other_purchases", name: "Any other purchases", bucket: "Wants", icon: "Compass", defaultBank: "Other" },
  { id: "hndloan_rtns", name: "Hndloan RTNs", bucket: "Savings", icon: "CircleDollarSign", defaultBank: "Other" },
  { id: "medical_exp", name: "Medical Exp", bucket: "Needs", icon: "Activity", defaultBank: "Other" },
  { id: "chit_mamaiah", name: "Chit Mamaiah", bucket: "Savings", icon: "Award", defaultBank: "Other" },
  { id: "india_investments", name: "India Investments", bucket: "Savings", icon: "LineChart", defaultBank: "Other" },
  { id: "india_travel_exp", name: "India Travel Exp", bucket: "Wants", icon: "Plane", defaultBank: "Other" },
  { id: "kids_ins_policy", name: "Kids INs Policy", bucket: "Savings", icon: "Baby", defaultBank: "Other" },
  { id: "hand_loans_given", name: "Hand Loans Given", bucket: "Savings", icon: "HandCoins", defaultBank: "Other" },
  { id: "given_hndloan_recvd", name: "Given Hndloan Recvd", bucket: "Income", icon: "Receipt", defaultBank: "Other" },
  { id: "dib_cc", name: "DIB CC", bucket: "Needs", icon: "CreditCard", defaultBank: "DIB" },
  { id: "mawarid_cc", name: "Mawarid CC", bucket: "Needs", icon: "CreditCard", defaultBank: "Mawarid" },
  { id: "mpl_rent", name: "MPL Rent", bucket: "Needs", icon: "Building", defaultBank: "Other" },
  { id: "to_amma", name: "To AMMA", bucket: "Needs", icon: "Milestone", defaultBank: "Other" },
];

export const MONTH_OPTIONS = [
  "Jun 2025", "Jul 2025", "Aug 2025", "Sept 2025", "Oct 2025", "Nov 2025", "Dec 2025",
  "Jan 2026", "Feb 2026", "Mar 2026", "Apr 2026", "May 2026", "Jun 2026", "Jul 2026",
  "Aug 2026", "Sep 2026", "Oct 2026", "Nov 2026", "Dec 2026", "Jan 2027", "Feb 2027"
];

export const INITIAL_TRANSACTION_SEED = [
  // Jan 2026 State
  { id: "s-jan26-1", date: "2026-01-01", monthKey: "Jan 2026", category: "salary", amount: 31500, isExpense: false, bankName: "Other", merchant: "Salary Credit" },
  { id: "s-jan26-2", date: "2026-01-02", monthKey: "Jan 2026", category: "personal_loan", amount: 9364, isExpense: true, bankName: "Other", merchant: "Personal Loan EMI", isRecurring: true },
  { id: "s-jan26-3", date: "2026-01-05", monthKey: "Jan 2026", category: "rent", amount: 13200, isExpense: true, bankName: "Other", merchant: "Home Rent Payment", isRecurring: true },
  { id: "s-jan26-4", date: "2026-01-10", monthKey: "Jan 2026", category: "house_hold_exp", amount: 2300, isExpense: true, bankName: "Other", merchant: "Household expenses" },
  { id: "s-jan26-5", date: "2026-01-15", monthKey: "Jan 2026", category: "hndloan_rtns", amount: 1541, isExpense: true, bankName: "Other", merchant: "Handloan Return" },
  { id: "s-jan26-6", date: "2026-01-18", monthKey: "Jan 2026", category: "chit_mamaiah", amount: 2147, isExpense: true, bankName: "Other", merchant: "Chit payment", isRecurring: true },
  { id: "s-jan26-7", date: "2026-01-20", monthKey: "Jan 2026", category: "given_hndloan_recvd", amount: 20000, isExpense: false, bankName: "Other", merchant: "Given handloan received back" },
  { id: "s-jan26-8", date: "2026-01-25", monthKey: "Jan 2026", category: "mpl_rent", amount: 356, isExpense: true, bankName: "Other", merchant: "MPL rent payment", isRecurring: true },
  { id: "s-jan26-9", date: "2026-01-28", monthKey: "Jan 2026", category: "to_amma", amount: 631, isExpense: true, bankName: "Other", merchant: "Transfer to AMMA" },

  // Feb 2026 State
  { id: "s-feb26-1", date: "2026-02-01", monthKey: "Feb 2026", category: "salary", amount: 30500, isExpense: false, bankName: "Other", merchant: "Salary Credit" },
  { id: "s-feb26-2", date: "2026-02-02", monthKey: "Feb 2026", category: "personal_loan", amount: 9364, isExpense: true, bankName: "Other", merchant: "Personal Loan EMI", isRecurring: true },
  { id: "s-feb26-3", date: "2026-02-10", monthKey: "Feb 2026", category: "house_hold_exp", amount: 3500, isExpense: true, bankName: "Other", merchant: "Household expenses" },
  { id: "s-feb26-4", date: "2026-02-15", monthKey: "Feb 2026", category: "sbi_nre", amount: 850, isExpense: true, bankName: "SBI", merchant: "SBI NRE Savings" },
  { id: "s-feb26-5", date: "2026-02-16", monthKey: "Feb 2026", category: "hndloan_rtns", amount: 1541, isExpense: true, bankName: "Other", merchant: "Handloan Return" },
  { id: "s-feb26-6", date: "2026-02-18", monthKey: "Feb 2026", category: "chit_mamaiah", amount: 2025, isExpense: true, bankName: "Other", merchant: "Chit payment", isRecurring: true },
  { id: "s-feb26-7", date: "2026-02-24", monthKey: "Feb 2026", category: "mpl_rent", amount: 344, isExpense: true, bankName: "Other", merchant: "MPL Rent", isRecurring: true },
  { id: "s-feb26-8", date: "2026-02-28", monthKey: "Feb 2026", category: "to_amma", amount: 486, isExpense: true, bankName: "Other", merchant: "AMMA Transfer" },

  // Mar 2026 State
  { id: "s-mar26-1", date: "2026-03-01", monthKey: "Mar 2026", category: "salary", amount: 31053, isExpense: false, bankName: "Other", merchant: "Salary Credit" },
  { id: "s-mar26-2", date: "2026-03-02", monthKey: "Mar 2026", category: "personal_loan", amount: 9364, isExpense: true, bankName: "Other", merchant: "Personal Loan EMI", isRecurring: true },
  { id: "s-mar26-3", date: "2026-03-05", monthKey: "Mar 2026", category: "rent", amount: 13200, isExpense: true, bankName: "Other", merchant: "Home Rent Payment", isRecurring: true },
  { id: "s-mar26-4", date: "2026-03-10", monthKey: "Mar 2026", category: "house_hold_exp", amount: 3500, isExpense: true, bankName: "Other", merchant: "Household expenses" }
];
