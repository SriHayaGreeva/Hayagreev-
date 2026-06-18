import React, { useState, useEffect, useMemo } from 'react';
import * as Icons from 'lucide-react';
import { CATEGORIES_LIST, MONTH_OPTIONS, INITIAL_TRANSACTION_SEED } from './categoriesData';
import { Transaction, CategorySpec } from './types';
import { formatCurrency, calculateMonthlySummary, getBudgetBreakdownGuideline, SIMULATED_SMS_TEMPLATES } from './utils';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Device mode state: emulate mobile phone vs desktop widescreen
  const [deviceLayout, setDeviceLayout] = useState<'mobile' | 'desktop'>('mobile');
  
  // Security System States
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    const isLockOn = localStorage.getItem('HAYAGREEV_LOCK_ON_STARTUP') ?? 'true';
    return isLockOn === 'true';
  });
  const [passcode, setPasscode] = useState<string>(() => {
    return localStorage.getItem('HAYAGREEV_PASSCODE') || '123456';
  });
  const [ownerName, setOwnerName] = useState<string>(() => {
    return localStorage.getItem('HAYAGREEV_OWNER_NAME') || 'D Srinivasulu';
  });
  const [enteredPIN, setEnteredPIN] = useState<string>("");
  const [pinError, setPinError] = useState<boolean>(false);
  const [biometricScanning, setBiometricScanning] = useState<boolean>(false);
  const [biometricStatus, setBiometricStatus] = useState<string>("");
  const [lockOnStartup, setLockOnStartup] = useState<boolean>(() => {
    return (localStorage.getItem('HAYAGREEV_LOCK_ON_STARTUP') ?? 'true') === 'true';
  });
  
  // Storage loaded states
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>("Jan 2026");
  
  // Custom dialogs
  const [activeTab, setActiveTab] = useState<'overview' | 'grid' | 'sms' | 'ledger' | 'settings'>('overview');
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // SMS Parsing active state
  const [pastedSms, setPastedSms] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [parsedTx, setParsedTx] = useState<any | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Booking helper
  const [selectedBookingCategory, setSelectedBookingCategory] = useState<string>("any_other_purchases");
  const [bookingAmount, setBookingAmount] = useState<number>(0);
  const [bookingMerchant, setBookingMerchant] = useState<string>("");
  const [bookingIsExpense, setBookingIsExpense] = useState<boolean>(true);
  const [bookingDate, setBookingDate] = useState<string>("");
  const [bookingBank, setBookingBank] = useState<string>("Other");
  const [bookingSmsText, setBookingSmsText] = useState<string>("");
  const [bookingCurrency, setBookingCurrency] = useState<string>("INR");
  const [bookingIsRecurring, setBookingIsRecurring] = useState<boolean>(false);

  // Manual transaction inputs
  const [manCategory, setManCategory] = useState<string>("groceries");
  const [manAmount, setManAmount] = useState<string>("");
  const [manMerchant, setManMerchant] = useState<string>("");
  const [manIsExpense, setManIsExpense] = useState<boolean>(true);
  const [manDate, setManDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [manBank, setManBank] = useState<string>("Other");
  const [manNotes, setManNotes] = useState<string>("");
  const [manCurrency, setManCurrency] = useState<string>("INR");
  const [manIsRecurring, setManIsRecurring] = useState<boolean>(false);

  // Active cell selection on the spreadsheet grid
  const [selectedGridCell, setSelectedGridCell] = useState<{ catId: string; monthKey: string } | null>(null);

  // Initialize and load from local storage
  useEffect(() => {
    try {
      const cached = localStorage.getItem('HAYAGREEV_TX_DATA');
      if (cached) {
        setTransactions(JSON.parse(cached));
      } else {
        setTransactions(INITIAL_TRANSACTION_SEED);
        localStorage.setItem('HAYAGREEV_TX_DATA', JSON.stringify(INITIAL_TRANSACTION_SEED));
      }
    } catch (e) {
      console.error("Failed to load cash transactions", e);
      setTransactions(INITIAL_TRANSACTION_SEED);
    }
  }, []);

  // Save updates helper
  const saveTransactions = (newTxList: Transaction[]) => {
    setTransactions(newTxList);
    try {
      localStorage.setItem('HAYAGREEV_TX_DATA', JSON.stringify(newTxList));
    } catch (e) {
      console.error("Local storage sync error", e);
    }
  };

  // --- SECURITY PIN AND BIOMETRIC SIMULATION HANDLERS ---
  const handlePinKeyPress = (digit: string) => {
    if (enteredPIN.length >= 6) return;
    const nextPin = enteredPIN + digit;
    setEnteredPIN(nextPin);
    
    if (nextPin.length === 6) {
      if (nextPin === passcode) {
        setIsLocked(false);
        setEnteredPIN("");
        setSuccessMessage(`Welcome back, ${ownerName}! Secured ledger unlocked.`);
        setTimeout(() => setSuccessMessage(null), 3500);
      } else {
        setPinError(true);
        setBiometricStatus("Passcode Incorrect - Try again!");
        setTimeout(() => {
          setEnteredPIN("");
          setPinError(false);
          setBiometricStatus("");
        }, 1200);
      }
    }
  };

  const handleBackspace = () => {
    setEnteredPIN(prev => prev.slice(0, -1));
  };

  const handleClearPin = () => {
    setEnteredPIN("");
  };

  const handleSimulateFingerprint = () => {
    if (biometricScanning) return;
    setBiometricScanning(true);
    setBiometricStatus("Searching biometrics database...");
    
    setTimeout(() => setBiometricStatus("Scanning fingerprint ridge patterns..."), 400);
    setTimeout(() => setBiometricStatus("Verifying secure enclave match..."), 800);
    setTimeout(() => {
      setBiometricStatus("Authentication Approved!");
      setIsLocked(false);
      setBiometricScanning(false);
      setBiometricStatus("");
      setSuccessMessage(`Biometrics verified! Welcome back, ${ownerName}.`);
      setTimeout(() => setSuccessMessage(null), 3500);
    }, 1400);
  };

  const renderLockLayout = (isMobileStyle: boolean) => {
    return (
      <div className={`w-full h-full bg-slate-950 text-white flex flex-col justify-between p-5 relative select-none font-sans ${isMobileStyle ? 'rounded-[28px]' : 'rounded-3xl min-h-[600px] justify-center max-w-sm mx-auto py-8 border border-slate-800 shadow-2xl bg-slate-950 text-white'}`}>
        
        {/* Glow Effects */}
        <div className="absolute top-8 left-8 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute bottom-8 right-8 w-28 h-28 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
        
        {/* Lock Title */}
        <div className="text-center space-y-2 z-10 pt-3 flex flex-col items-center">
          <div className="inline-flex items-center gap-1 bg-indigo-500/10 border border-indigo-450/20 px-3 py-1 rounded-full text-[9px] font-black tracking-widest text-indigo-400 uppercase">
            <Icons.Lock className="w-3 h-3 text-indigo-400 animate-pulse" />
            Workspace Secured
          </div>
          
          <div className="flex flex-col items-center pt-2">
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-md font-black tracking-widest text-white border border-indigo-400/30 shadow-md relative">
              <span className="relative z-10 font-mono">
                {ownerName.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "DS"}
              </span>
              <div className="absolute inset-0 bg-indigo-500 rounded-full animate-ping opacity-10"></div>
            </div>
            
            <h2 className="text-md font-extrabold text-white mt-2.5 tracking-tight leading-none">
              Welcome back, {ownerName}
            </h2>
            <p className="text-[8px] text-slate-450 font-bold font-mono tracking-widest text-indigo-300 mt-1">
              HAYAGREEV SMART LEDGER
            </p>
          </div>
        </div>

        {/* PIN Indicators */}
        <div className="space-y-3.5 z-10 my-1">
          <div className={`flex justify-center items-center gap-3 py-1 ${pinError ? 'animate-bounce text-red-500' : ''}`}>
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div 
                key={idx} 
                className={`w-3 h-3 rounded-full border-2 transition-all duration-155 ${
                  idx < enteredPIN.length 
                    ? pinError 
                      ? 'bg-red-500 border-red-500 scale-110 shadow-lg' 
                      : 'bg-indigo-400 border-indigo-400 scale-115 shadow-md shadow-indigo-500/30' 
                    : 'border-slate-750 bg-slate-900/60'
                }`}
              />
            ))}
          </div>
          
          {biometricStatus && (
            <p className="text-[9px] font-mono font-bold tracking-tight text-center text-indigo-300 bg-slate-900/50 py-1 px-3 rounded-lg max-w-[220px] mx-auto truncate">
              {biometricStatus}
            </p>
          )}
        </div>

        {/* PIN pad keyboard */}
        <div className="grid grid-cols-3 gap-y-3 gap-x-5 justify-items-center max-w-[240px] mx-auto z-10 pt-1">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
            <button
              key={num}
              onClick={() => handlePinKeyPress(num)}
              type="button"
              className="w-11 h-11 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 active:scale-90 text-sm font-bold text-white flex items-center justify-center transition-all cursor-pointer shadow shadow-black/20"
            >
              {num}
            </button>
          ))}
          
          <button
            onClick={handleClearPin}
            type="button"
            className="w-11 h-11 text-[9px] font-black tracking-wider text-slate-400 hover:text-white active:scale-95 transition-all cursor-pointer"
          >
            Clear
          </button>
          
          <button
            onClick={() => handlePinKeyPress("0")}
            type="button"
            className="w-11 h-11 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 active:scale-90 text-sm font-bold text-white flex items-center justify-center transition-all cursor-pointer shadow"
          >
            0
          </button>
          
          <button
            onClick={handleBackspace}
            type="button"
            className="w-11 h-11 text-slate-400 hover:text-white active:scale-95 flex items-center justify-center transition-all cursor-pointer"
          >
            <Icons.Delete className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Simulated Biometrics scan spot */}
        <div className="text-center z-10 pt-2 flex flex-col items-center space-y-1.5 pb-2">
          <button 
            disabled={biometricScanning}
            onClick={handleSimulateFingerprint}
            type="button"
            className={`w-12 h-12 rounded-full border-2 flex items-center justify-center relative transition-all cursor-pointer shadow-lg ${
              biometricScanning 
                ? 'bg-indigo-500/20 border-indigo-400 text-indigo-400 scale-95' 
                : 'bg-slate-900/90 border-slate-700 text-slate-350 hover:text-indigo-400 hover:border-indigo-400/40'
            }`}
          >
            {biometricScanning && (
              <div className="absolute inset-0 rounded-full border border-indigo-400 animate-ping opacity-30"></div>
            )}
            <Icons.Fingerprint className="w-6 h-6" />
          </button>
          <div className="leading-tight">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
              {biometricScanning ? "Calibrating..." : "Tap Fingerprint Scanner"}
            </span>
            <span className="text-[7px] text-slate-500 mt-0.5 block">
              Biometrics & Fingerprint emulation mode
            </span>
          </div>
        </div>

      </div>
    );
  };

  // Safe Lucide Icon resolver component
  const ResolveIcon = ({ name, className = "w-5 h-5 text-gray-600" }: { name: string; className?: string }) => {
    let Comp = (Icons as any)[name];
    if (!Comp) {
      if (name === "HomeSub") Comp = Icons.Home;
      else if (name === "GraduationCap") Comp = Icons.BookOpen;
      else if (name === "HeartPulse") Comp = Icons.Heart;
      else if (name === "HandCoins" || name === "Receipt" || name === "Milestone") Comp = Icons.DollarSign;
      else Comp = Icons.Coins;
    }
    return <Comp className={className} />;
  };

  // Active Month summary stats
  const activeSummary = useMemo(() => {
    return calculateMonthlySummary(transactions, selectedMonth);
  }, [transactions, selectedMonth]);

  // Guidelines targets
  const guidelineBreakdown = useMemo(() => {
    return getBudgetBreakdownGuideline(activeSummary.income);
  }, [activeSummary.income]);

  // Handler to parse simulated or custom SMS via Express server route
  const handleParseSms = async (textToParse: string) => {
    if (!textToParse.trim()) {
      setErrorMessage("Please type or select an SMS alert first.");
      return;
    }
    setIsParsing(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    setParsedTx(null);

    try {
      const response = await fetch("/api/sms-parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToParse })
      });

      if (!response.ok) {
        throw new Error("Server parser response error");
      }

      const parsed = await response.json();
      setParsedTx(parsed);

      // Prepopulate booking states dynamically from Gemini's intelligent inference
      setBookingAmount(parsed.amount || 0);
      setBookingMerchant(parsed.merchant || "Merchant");
      setBookingIsExpense(parsed.isExpense !== false);
      setBookingDate(parsed.date || new Date().toISOString().split('T')[0]);
      setBookingBank(parsed.bankName || "Other");
      setBookingSmsText(textToParse);
      setBookingCurrency(parsed.currency || "INR");

      // Resolve Gemini's suggested category string back to the corresponding category ID in our official list
      const matchedCat = CATEGORIES_LIST.find(
        c => c.name.toLowerCase().trim() === (parsed.suggestedCategory || "").toLowerCase().trim() ||
             c.id.toLowerCase().trim() === (parsed.suggestedCategory || "").toLowerCase().trim()
      );
      setSelectedBookingCategory(matchedCat ? matchedCat.id : "any_other_purchases");

      setSuccessMessage(`Successfully analyzed via ${parsed.parseMethod === "gemini" ? "Gemini 3.5-Flash" : "local regex parser"}!`);
    } catch (err: any) {
      console.warn("SMS parsing failed:", err);
      setErrorMessage("Could not parse SMS. Please try again or use manual add.");
    } finally {
      setIsParsing(false);
    }
  };

  // Confirm and save parsed transaction into active list
  const handleBookSmsTransaction = () => {
    if (bookingAmount <= 0) {
      setErrorMessage("Invalid transaction amount.");
      return;
    }

    const newTx: Transaction = {
      id: `sms-${Date.now()}`,
      date: bookingDate,
      monthKey: selectedMonth, // Always bind to the active viewing month panel to affect current calculations
      category: selectedBookingCategory,
      amount: bookingAmount,
      currency: bookingCurrency,
      isExpense: bookingIsExpense,
      merchant: bookingMerchant,
      bankName: bookingBank,
      notes: "Auto-parsed SMS",
      isAutoParsed: true,
      smsSource: bookingSmsText,
      isRecurring: bookingIsRecurring
    };

    const updated = [newTx, ...transactions];
    saveTransactions(updated);
    
    // Clear parse screen states
    setParsedTx(null);
    setPastedSms("");
    setBookingIsRecurring(false);
    setSuccessMessage(`Booked ${formatCurrency(bookingAmount, bookingCurrency)} under ${CATEGORIES_LIST.find(c => c.id === selectedBookingCategory)?.name}!`);
    setActiveTab('overview');
  };

  // Add standard manual transaction
  const handleAddManualTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(manAmount);
    if (!amt || amt <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    // Determine target month key based on date
    const dateObj = new Date(manDate);
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const yr = dateObj.getFullYear();
    const mn = monthNames[dateObj.getMonth()];
    const inferredMonthKey = `${mn} ${yr}`;

    const newTx: Transaction = {
      id: `manual-${Date.now()}`,
      date: manDate,
      monthKey: inferredMonthKey,
      category: manCategory,
      amount: amt,
      currency: manCurrency,
      isExpense: manIsExpense,
      merchant: manMerchant || "Direct Entry",
      bankName: manBank,
      notes: manNotes,
      isRecurring: manIsRecurring
    };

    saveTransactions([newTx, ...transactions]);

    // Force selection to matched month so they see the result immediately
    if (MONTH_OPTIONS.includes(inferredMonthKey)) {
      setSelectedMonth(inferredMonthKey);
    }

    // Reset fields
    setManAmount("");
    setManMerchant("");
    setManNotes("");
    setManIsRecurring(false);
    setShowAddModal(false);
    setSuccessMessage("Transaction logged successfully!");
    
    // Auto timeout messaging
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // Reset database back to default spreadsheet seeds
  const handleResetToSeeds = () => {
    if (confirm("Are you sure you want to reset all data back to the original Jan-Mar 2026 spreadsheet values? This replaces custom entries.")) {
      saveTransactions(INITIAL_TRANSACTION_SEED);
      setSelectedMonth("Jan 2026");
      setSuccessMessage("Database reset successfully.");
    }
  };

  // Remove existing transaction
  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter(t => t.id !== id);
    saveTransactions(updated);
  };

  // Calculate grid value: sum of matching type for category & month
  const getGridValue = (catId: string, monthKey: string): number => {
    const matches = transactions.filter(t => t.category === catId && t.monthKey === monthKey);
    return matches.reduce((sum, current) => sum + (current.isExpense ? -current.amount : current.amount), 0);
  };

  // Export database as local Backup payload
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(transactions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `HAYAGREEV_BackUp_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Pre-seed mock SMS template click
  const handlePickSmsTemplate = (tmpl: any) => {
    setPastedSms(tmpl.smsText);
    setErrorMessage(null);
    setSuccessMessage(null);
    setParsedTx(null);
  };

  // Filtered transactions for searchable list inside ledger tab
  const filteredLedger = useMemo(() => {
    return transactions.filter(t => {
      const categoryLabel = CATEGORIES_LIST.find(c => c.id === t.category)?.name || "Unknown";
      const q = searchQuery.toLowerCase();
      return (
        t.merchant?.toLowerCase().includes(q) ||
        t.bankName?.toLowerCase().includes(q) ||
        t.notes?.toLowerCase().includes(q) ||
        categoryLabel.toLowerCase().includes(q) ||
        t.monthKey.toLowerCase().includes(q)
      );
    });
  }, [transactions, searchQuery]);

  // Aggregate stats across all entered months for high-level spreadsheet reporting
  const allMonthsTotals = useMemo(() => {
    return MONTH_OPTIONS.map(m => {
      let incomeSum = 0;
      let expenseSum = 0;
      transactions.forEach(t => {
        if (t.monthKey === m) {
          if (t.isExpense) expenseSum += t.amount;
          else incomeSum += t.amount;
        }
      });
      return {
        month: m,
        income: incomeSum,
        expense: expenseSum,
        net: incomeSum - expenseSum
      };
    });
  }, [transactions]);

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-slate-900 flex flex-col font-sans" id="app_root_container">
      
      {/* Top Banner Control Panel (Always Visible) */}
      <header className="bg-white border-b border-slate-200 p-4 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-md">
              <Icons.Inbox className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-indigo-900">HAYAGREEV</h1>
              <p className="text-xs text-slate-500 font-medium">Dubai & India 50-30-20 Smart Expense Manager</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {/* Environment Info Badges */}
            <span className="bg-slate-100 text-slate-600 text-[10px] font-mono px-2 py-1 rounded border border-slate-200">
              📍 UAE + India Forex Sync
            </span>
            <span className="bg-slate-100 text-indigo-600 text-[10px] font-mono px-2 py-1 rounded border border-slate-200">
              ⚡ LIVE PREVIEW
            </span>
            <span className="bg-indigo-50 text-indigo-700 text-[10px] font-mono px-2 py-1 rounded border border-indigo-100">
              🤖 G-3.5-FLASH
            </span>

            <div className="h-4 w-px bg-slate-200 mx-2 hidden sm:block"></div>

            {/* Layout Mode Toggler */}
            <div className="bg-slate-100 p-1 rounded-xl border border-slate-200 flex gap-1">
              <button 
                id="btn_mode_mobile"
                onClick={() => setDeviceLayout('mobile')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all ${deviceLayout === 'mobile' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <Icons.Smartphone className="w-3.5 h-3.5" />
                Pixel Emulator
              </button>
              <button 
                id="btn_mode_desktop"
                onClick={() => setDeviceLayout('desktop')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all ${deviceLayout === 'desktop' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <Icons.Monitor className="w-3.5 h-3.5" />
                Widescreen Mode
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body container */}
      <main className="flex-1 flex flex-col p-4 md:p-6 max-w-7xl mx-auto w-full justify-center items-center">
        
        {successMessage && (
          <div className="w-full max-w-4xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-2xl mb-4 text-xs font-bold flex items-center justify-between shadow-sm" id="alert-success">
            <span className="flex items-center gap-2">
              <Icons.Check className="w-4 h-4 text-emerald-600" />
              {successMessage}
            </span>
            <button onClick={() => setSuccessMessage(null)} className="text-emerald-500 hover:text-emerald-700">
              <Icons.X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="w-full max-w-4xl bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-2xl mb-4 text-xs font-bold flex items-center justify-between shadow-sm" id="alert-error">
            <span className="flex items-center gap-2">
              <Icons.Info className="w-4 h-4 text-rose-600" />
              {errorMessage}
            </span>
            <button onClick={() => setErrorMessage(null)} className="text-rose-500 hover:text-rose-700">
              <Icons.X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* --- OPTION 1: EMULATED MOBILE VIEW (Gives that neat, tactile Android feeling) --- */}
        {deviceLayout === 'mobile' ? (
          <div id="pixel_phone_shell" className="w-[385px] h-[780px] bg-slate-900 rounded-[44px] p-3.5 border-[6px] border-slate-700 shadow-xl relative flex flex-col overflow-hidden my-4">
            
            {/* Android Speaker and Punchhole notch */}
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-40 h-5 flex items-center justify-between px-3 z-50">
              <div className="w-14 h-1 bg-slate-800 rounded"></div>
              <div className="w-3.5 h-3.5 bg-slate-900 rounded-full border border-slate-800"></div>
            </div>

            {/* Android Status bar */}
            <div className="flex items-center justify-between px-6 pt-6 pb-2 text-[10px] font-bold text-slate-400 tracking-wider">
              <span>09:52 AM</span>
              <div className="flex items-center gap-1.5">
                <Icons.Coins className="w-3 h-3 text-indigo-500" />
                <span>5G</span>
                <span>📶</span>
                <span>🔋 85%</span>
              </div>
            </div>

            {/* Simulated Android Screen area */}
            <div className="flex-1 bg-[#F3F4F6] rounded-[28px] overflow-hidden flex flex-col border border-slate-200 relative text-slate-900">
              {isLocked ? (
                renderLockLayout(true)
              ) : (
                <>
                  {/* Phone app header */}
              <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-20 shadow-sm text-slate-900">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse"></div>
                  <span className="font-bold text-xs tracking-tight text-indigo-950">HAYAGREEV</span>
                </div>
                
                {/* Month Dropdown selector */}
                <select 
                  id="phone_month_selector"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="bg-slate-50 text-slate-800 text-xs font-bold px-2.5 py-1.5 rounded-lg border border-slate-200 max-w-[125px] focus:outline-none focus:border-indigo-600 cursor-pointer"
                >
                  {MONTH_OPTIONS.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {/* Dynamic scrollable app viewport */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 text-slate-800 pb-20">
                
                {/* VIEW TAB 1: OVERVIEW */}
                {activeTab === 'overview' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    
                    {/* Visual Card detailing 50-30-20 balance */}
                    <div className="bg-white p-5 rounded-3xl border border-slate-200 relative overflow-hidden shadow-sm text-slate-800">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none"></div>
                      
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Salary / Inflow</p>
                          <h3 className="text-2xl font-black text-indigo-600 tracking-tight mt-0.5">
                            {formatCurrency(activeSummary.income, "INR")}
                          </h3>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Net Saved/Balance</p>
                          <h3 className={`text-sm font-black tracking-tight mt-1 ${activeSummary.income - (activeSummary.needs + activeSummary.wants + activeSummary.savings) >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {formatCurrency(activeSummary.income - (activeSummary.needs + activeSummary.wants + activeSummary.savings), "INR")}
                          </h3>
                        </div>
                      </div>

                      {/* Thin progressive bar showing outflow */}
                      <div className="mt-4 space-y-1">
                        <div className="flex justify-between text-[10px] font-semibold text-slate-500">
                          <span>Outflow: {formatCurrency(activeSummary.needs + activeSummary.wants + activeSummary.savings, "INR")}</span>
                          <span>{activeSummary.income > 0 ? Math.round(((activeSummary.needs + activeSummary.wants + activeSummary.savings)/activeSummary.income)*100) : 0}% of income</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex shadow-inner">
                          <div 
                            style={{ width: `${activeSummary.income > 0 ? (activeSummary.needs/activeSummary.income)*100 : 0}%` }} 
                            className="bg-sky-500 h-full transition-all" 
                            title="Needs"
                          ></div>
                          <div 
                            style={{ width: `${activeSummary.income > 0 ? (activeSummary.wants/activeSummary.income)*100 : 0}%` }} 
                            className="bg-amber-500 h-full transition-all" 
                            title="Wants"
                          ></div>
                          <div 
                            style={{ width: `${activeSummary.income > 0 ? (activeSummary.savings/activeSummary.income)*100 : 0}%` }} 
                            className="bg-teal-500 h-full transition-all" 
                            title="Savings"
                          ></div>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Row Gauges for 50-30-20 */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-450 tracking-wider uppercase mb-1 flex items-center gap-1">
                        <Icons.PieChart className="w-3.5 h-3.5 text-indigo-650" />
                        50-30-20 Rule Breakdown
                      </h4>

                      {/* 1. Needs (50% target) */}
                      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-slate-800">
                        <div className="flex justify-between text-xs font-bold">
                          <div className="flex items-center gap-1.5 text-sky-600">
                            <span className="w-2 h-2 rounded-full bg-sky-500"></span>
                            Needs (50% Target)
                          </div>
                          <span>{formatCurrency(activeSummary.needs, "INR")}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-1.5">
                          <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div 
                              style={{ width: `${Math.min(100, (activeSummary.needs / Math.max(1, guidelineBreakdown.needs)) * 100)}%` }} 
                              className={`h-full transition-all ${activeSummary.needs > guidelineBreakdown.needs ? 'bg-rose-500' : 'bg-sky-500'}`}
                            ></div>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-slate-400 shrink-0">
                            Budget: {formatCurrency(guidelineBreakdown.needs, "INR")}
                          </span>
                        </div>
                        {activeSummary.needs > guidelineBreakdown.needs && activeSummary.needs > 0 && (
                          <div className="text-[10px] text-rose-500 font-bold mt-1 flex items-center gap-1">
                            ⚠️ Overdraft alert: Needs exceeded 50% target limits.
                          </div>
                        )}
                      </div>

                      {/* 2. Wants (30% target) */}
                      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-slate-800">
                        <div className="flex justify-between text-xs font-bold">
                          <div className="flex items-center gap-1.5 text-amber-600">
                            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                            Wants (30% Target)
                          </div>
                          <span>{formatCurrency(activeSummary.wants, "INR")}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-1.5">
                          <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div 
                              style={{ width: `${Math.min(100, (activeSummary.wants / Math.max(1, guidelineBreakdown.wants)) * 100)}%` }} 
                              className={`h-full transition-all ${activeSummary.wants > guidelineBreakdown.wants ? 'bg-rose-500' : 'bg-amber-500'}`}
                            ></div>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-slate-400 shrink-0">
                            Budget: {formatCurrency(guidelineBreakdown.wants, "INR")}
                          </span>
                        </div>
                      </div>

                      {/* 3. Savings (20% target) */}
                      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-slate-800">
                        <div className="flex justify-between text-xs font-bold">
                          <div className="flex items-center gap-1.5 text-teal-600">
                            <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                            Savings/Debt Ret (20% Target)
                          </div>
                          <span>{formatCurrency(activeSummary.savings, "INR")}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-1.5">
                          <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div 
                              style={{ width: `${Math.min(100, (activeSummary.savings / Math.max(1, guidelineBreakdown.savings)) * 100)}%` }} 
                              className="bg-teal-500 h-full transition-all"
                            ></div>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-slate-400 shrink-0">
                            Target: {formatCurrency(guidelineBreakdown.savings, "INR")}
                          </span>
                        </div>
                      </div>

                    </div>

                    {/* --- MONTHLY RECURRING EXPECTED BILLS SYSTEM CARD --- */}
                    {(() => {
                      // 1. Identify distinct expectations: Any transaction ever tagged isRecurring: true
                      const uniqueRecurringBills: { merchant: string; amount: number; currency: string; category: string; isExpense: boolean }[] = [];
                      const seenKey = new Set<string>();
                      transactions.forEach(t => {
                        if (t.isRecurring) {
                          const key = `${t.merchant?.toLowerCase() || "unknown"}-${t.amount}-${t.currency || "INR"}`;
                          if (!seenKey.has(key)) {
                            seenKey.add(key);
                            uniqueRecurringBills.push({
                              merchant: t.merchant || "Recurring Subscription",
                              amount: t.amount,
                              currency: t.currency || "INR",
                              category: t.category,
                              isExpense: t.isExpense
                            });
                          }
                        }
                      });

                      if (uniqueRecurringBills.length === 0) {
                        return (
                          <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-5 rounded-3xl text-center space-y-2 text-slate-400">
                            <Icons.CalendarClock className="w-8 h-8 mx-auto text-slate-300" />
                            <p className="text-xs font-bold text-slate-700">Monthly Recurring Commitments</p>
                            <p className="text-[10px] my-1 leading-normal max-w-[280px] mx-auto text-slate-400">
                              Tag repeating expenses (e.g. Netflix, Rent, Wifi) as "Monthly Recurring" to track upcoming expected bills here!
                            </p>
                          </div>
                        );
                      }

                      // 2. Determine paid state during current selected tab month
                      const activeMonthTxs = transactions.filter(t => t.monthKey === selectedMonth);
                      const statusList = uniqueRecurringBills.map(bill => {
                        const paidTx = activeMonthTxs.find(t2 => 
                          t2.merchant?.toLowerCase() === bill.merchant.toLowerCase() && 
                          Math.abs(t2.amount - bill.amount) < 1 &&
                          (t2.currency || "INR") === (bill.currency || "INR")
                        );
                        return {
                          ...bill,
                          isPaid: !!paidTx,
                          paidTxId: paidTx?.id
                        };
                      });

                      // 3. Compute sums grouped by currency
                      const currencies = Array.from(new Set(uniqueRecurringBills.map(b => b.currency)));

                      return (
                        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm text-slate-800 space-y-3.5 relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-full blur-lg pointer-events-none"></div>
                          
                          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                            <div className="flex items-center gap-1.5">
                              <Icons.CalendarClock className="w-5 h-5 text-indigo-650" />
                              <div>
                                <h4 className="text-xs font-black text-slate-850 uppercase tracking-wider">Recurring Bills & Subscriptions</h4>
                                <p className="text-[9px] text-slate-400 font-bold">Expectance tracking for {selectedMonth}</p>
                              </div>
                            </div>
                            <span className="text-[9px] bg-indigo-50 text-indigo-700 font-extrabold px-2 py-0.5 rounded-full font-mono uppercase">
                              {statusList.filter(b => b.isPaid).length} / {statusList.length} Paid
                            </span>
                          </div>

                          {/* Currency Group Headers for Sums */}
                          <div className="grid grid-cols-1 gap-2 bg-slate-50 p-3 rounded-2xl text-xs font-semibold">
                            {currencies.map(curr => {
                              const totalExpected = statusList.filter(b => b.currency === curr).reduce((acc, b) => acc + b.amount, 0);
                              const paidAmount = statusList.filter(b => b.currency === curr && b.isPaid).reduce((acc, b) => acc + b.amount, 0);
                              const pendingAmount = totalExpected - paidAmount;
                              return (
                                <div key={curr} className="space-y-1">
                                  <div className="text-[9px] text-slate-450 uppercase tracking-widest font-black flex justify-between">
                                    <span>{curr} Outlay Summary</span>
                                    {pendingAmount > 0 && <span className="text-amber-600 animate-pulse font-bold">Upcoming Bills Pending!</span>}
                                  </div>
                                  <div className="grid grid-cols-3 gap-1 pt-1 text-center font-bold text-[11px] leading-tight">
                                    <div className="bg-white border border-slate-100 p-1.5 rounded-xl">
                                      <span className="text-[8px] text-slate-400 block font-normal uppercase">Expected</span>
                                      <span className="text-slate-800">{formatCurrency(totalExpected, curr)}</span>
                                    </div>
                                    <div className="bg-white border border-slate-100 p-1.5 rounded-xl">
                                      <span className="text-[8px] text-slate-400 block font-normal uppercase">Paid</span>
                                      <span className="text-emerald-600">{formatCurrency(paidAmount, curr)}</span>
                                    </div>
                                    <div className="bg-white border border-slate-100 p-1.5 rounded-xl">
                                      <span className="text-[8px] text-slate-400 block font-normal uppercase">Pending</span>
                                      <span className={pendingAmount > 0 ? "text-amber-600" : "text-slate-400"}>
                                        {formatCurrency(pendingAmount, curr)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* List of outstanding and paid subscriptions */}
                          <div className="space-y-1.5 max-h-[190px] overflow-y-auto pr-1">
                            {statusList.map((bill, index) => {
                              const catSpec = CATEGORIES_LIST.find(c => c.id === bill.category);
                              return (
                                <div key={index} className="flex justify-between items-center bg-slate-50/50 hover:bg-slate-50 p-2.5 rounded-2xl border border-slate-100 text-xs transition-all">
                                  <div className="flex items-center gap-2 max-w-[60%]">
                                    <div className={`p-1.5 rounded-xl ${bill.isPaid ? 'bg-emerald-50 text-emerald-650' : 'bg-amber-50 text-amber-600 animate-pulse'}`}>
                                      <ResolveIcon name={catSpec?.icon || "Coins"} className="w-3.5 h-3.5" />
                                    </div>
                                    <div className="truncate">
                                      <p className="font-extrabold text-slate-800 tracking-tight truncate">{bill.merchant}</p>
                                      <p className="text-[9px] text-slate-400 font-medium">
                                        {catSpec?.name || "Other"} • <span className="font-mono font-bold text-slate-500">{formatCurrency(bill.amount, bill.currency)}</span>
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    {bill.isPaid ? (
                                      <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                                        <Icons.Check className="w-2.5 h-2.5" />
                                        Paid
                                      </span>
                                    ) : (
                                      <div className="flex items-center gap-1">
                                        <span className="text-[8px] font-black text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                                          <Icons.AlertCircle className="w-2.5 h-2.5" />
                                          Upcoming
                                        </span>
                                        <button
                                          onClick={() => {
                                            const confirmBook = confirm(`Add and book recurring transaction "${bill.merchant}" of ${formatCurrency(bill.amount, bill.currency)} in the viewing month ${selectedMonth}?`);
                                            if (confirmBook) {
                                              // Determine a suitable date (middle of month or current date)
                                              const todayStr = new Date().toISOString().split('T')[0];
                                              
                                              const newTx: Transaction = {
                                                id: `rebook-${Date.now()}`,
                                                date: todayStr,
                                                monthKey: selectedMonth,
                                                category: bill.category,
                                                amount: bill.amount,
                                                currency: bill.currency,
                                                isExpense: bill.isExpense,
                                                merchant: bill.merchant,
                                                bankName: "Other",
                                                notes: `Quick-Booked Recurring expected bill: ${bill.merchant}`,
                                                isRecurring: true
                                              };
                                              saveTransactions([newTx, ...transactions]);
                                              setSuccessMessage(`Logged recurring charge of ${bill.merchant}!`);
                                              setTimeout(() => setSuccessMessage(null), 4000);
                                            }
                                          }}
                                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] px-2 py-1 rounded-lg shadow-sm transition-all focus:outline-none"
                                        >
                                          Book
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Quick Activity logged logs from the active month */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase flex items-center gap-1">
                          <Icons.CalendarDays className="w-3.5 h-3.5 text-indigo-650" />
                          Ledger Logs — {selectedMonth}
                        </h4>
                        <span className="text-[10px] text-indigo-600 font-bold font-mono">
                          {transactions.filter(t => t.monthKey === selectedMonth).length} entries
                        </span>
                      </div>

                      <div className="space-y-1.5 max-h-[170px] overflow-y-auto pr-1">
                        {transactions.filter(t => t.monthKey === selectedMonth).length === 0 ? (
                          <div className="text-center bg-white border border-slate-100 p-6 rounded-2xl text-xs text-slate-450 shadow-sm">
                            No entries logged yet for {selectedMonth}.
                          </div>
                        ) : (
                          transactions.filter(t => t.monthKey === selectedMonth).map(t => {
                            const cat = CATEGORIES_LIST.find(c => c.id === t.category);
                            return (
                              <div key={t.id} className="flex items-center justify-between p-2.5 rounded-2xl bg-white border border-slate-100 hover:bg-slate-50/60 text-xs transition-all shadow-sm text-slate-800">
                                <div className="flex items-center gap-2">
                                  <div className={`p-1.5 rounded-xl ${t.isExpense ? 'bg-slate-50 text-slate-650' : 'bg-emerald-50 text-emerald-650'}`}>
                                    <ResolveIcon name={cat?.icon || "Coins"} className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <p className="font-bold text-slate-800 max-w-[150px] truncate">{t.merchant}</p>
                                      {t.isRecurring && (
                                        <span className="bg-indigo-55 bg-indigo-50 text-indigo-650 text-[7px] font-black px-1 py-0.2 rounded flex items-center gap-0.5 border border-indigo-100 uppercase tracking-wide shrink-0" title="Monthly Recurring Bill">
                                          <Icons.Repeat className="w-2 h-2" />
                                          Recurring
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[9px] text-slate-400 font-medium">
                                      {t.date} • {cat?.name}
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <span className={`font-mono font-bold text-xs ${t.isExpense ? 'text-slate-800' : 'text-emerald-600'}`}>
                                    {t.isExpense ? "-" : "+"} {formatCurrency(t.amount, t.currency || "INR")}
                                  </span>
                                  <button 
                                    onClick={() => handleDeleteTransaction(t.id)}
                                    className="block ml-auto mt-0.5 text-red-500 hover:text-red-700 text-[10px] px-1 font-bold"
                                    title="Delete Entry"
                                  >
                                    delete
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Quick Seed Reset block */}
                    <div className="flex items-center justify-between pt-2">
                      <button 
                        onClick={handleResetToSeeds}
                        className="text-[10px] text-indigo-650 select-none font-bold flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 transition-all border border-slate-200 shadow-sm"
                      >
                        <Icons.RefreshCw className="w-3 h-3 text-amber-500 animate-spin-hover" />
                        Reload Reference Spreadsheet Setup
                      </button>
                    </div>

                  </motion.div>
                )}

                {/* VIEW TAB 2: SHEET CELLS SPREADSHEET */}
                {activeTab === 'grid' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-500 tracking-wider uppercase">Reference Spreadsheet Cells</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Cell summaries for {selectedMonth}. Tap row to adjust.</p>
                      </div>
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                        {CATEGORIES_LIST.length} Rows
                      </span>
                    </div>

                    <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
                      {CATEGORIES_LIST.map((catSpec) => {
                        const cellSumVal = getGridValue(catSpec.id, selectedMonth);
                        return (
                          <div 
                            key={catSpec.id}
                            onClick={() => {
                              setSelectedGridCell({ catId: catSpec.id, monthKey: selectedMonth });
                              // prefill manual builder
                              setManCategory(catSpec.id);
                              setManIsExpense(catSpec.bucket !== "Income");
                              setShowAddModal(true);
                            }}
                            className="p-2.5 rounded-2xl bg-white border border-slate-100 hover:bg-slate-50 transition-all text-xs flex items-center justify-between cursor-pointer shadow-sm"
                          >
                            <div className="flex items-center gap-2.5">
                              <div className={`p-2 rounded-xl ${
                                catSpec.bucket === "Income" ? 'bg-emerald-50 text-emerald-700' :
                                catSpec.bucket === "Needs" ? 'bg-sky-50 text-sky-700' :
                                catSpec.bucket === "Wants" ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'
                              }`}>
                                <ResolveIcon name={catSpec.icon} className="w-4 h-4" />
                              </div>
                              <div>
                                <h5 className="font-bold text-slate-800">{catSpec.name}</h5>
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                                  catSpec.bucket === "Income" ? 'bg-emerald-50 text-emerald-700' :
                                  catSpec.bucket === "Needs" ? 'bg-sky-50 text-sky-700' :
                                  catSpec.bucket === "Wants" ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'
                                }`}>
                                  {catSpec.bucket}
                                </span>
                              </div>
                            </div>
                            <div className="text-right font-mono">
                              {cellSumVal === 0 ? (
                                <span className="text-slate-300 font-semibold">—</span>
                              ) : (
                                <span className={`font-bold ${cellSumVal > 0 ? 'text-emerald-600' : 'text-slate-705'}`}>
                                  {formatCurrency(cellSumVal, "INR")}
                                </span>
                              )}
                              <span className="block text-[8px] text-slate-400 font-sans font-semibold mt-0.5">tap cell to edit</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* VIEW TAB 3: SMART SMS AUTO PARSER (THE CORE REQUIREMENT) */}
                {activeTab === 'sms' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 tracking-wider uppercase mb-1 flex items-center gap-1">
                        <Icons.Sparkles className="w-4 h-4 text-indigo-650" />
                        Smart SMS Parser Engine
                      </h4>
                      <p className="text-[10px] text-slate-450 leading-relaxed">
                        Simulating Android SMS Reading: Copy-paste bank messages or pick a template from your credit cards & loans.
                      </p>
                    </div>

                    {/* Preconfigured templates */}
                    <div className="bg-white p-4 rounded-3xl border border-slate-200 space-y-2 shadow-sm text-slate-800">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Simulate SMS received alerts:</p>
                      <div className="flex gap-2 overflow-x-auto pb-1.5 pr-1 text-[11px] select-none">
                        {SIMULATED_SMS_TEMPLATES.map((tmpl, idx) => (
                          <button
                            key={idx}
                            onClick={() => handlePickSmsTemplate(tmpl)}
                            className="bg-slate-50 border border-slate-200 hover:bg-indigo-50 hover:border-indigo-150 active:scale-95 text-slate-700 px-3 py-1.5 rounded-xl shrink-0 transition-all font-bold leading-tight text-left max-w-[170px]"
                          >
                            <span className="block font-bold text-indigo-650 text-[9px] uppercase tracking-wider mb-0.5">{tmpl.bankName} Alert</span>
                            {tmpl.description}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Custom SMS Paste textarea */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Message body to auto-scan:</label>
                      <textarea
                        value={pastedSms}
                        onChange={(e) => setPastedSms(e.target.value)}
                        placeholder="Paste arbitrary alert e.g. 'Debited AED 350.00 from Mawarid card at Petrol Station on 15-Jun-2026'..."
                        className="w-full h-24 bg-white text-xs p-3 rounded-2xl border border-slate-205 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 text-slate-800 placeholder-slate-400 resize-none shadow-sm font-semibold"
                      />
                    </div>

                    <button
                      onClick={() => handleParseSms(pastedSms)}
                      disabled={isParsing || !pastedSms.trim()}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-105 disabled:text-slate-400 font-bold text-xs py-3 rounded-2xl transition-all shadow-sm active:scale-[99] text-white flex items-center justify-center gap-2"
                    >
                      {isParsing ? (
                        <>
                          <Icons.RefreshCw className="w-4 h-4 animate-spin" />
                          Running AI SMS Parse Engine...
                        </>
                      ) : (
                        <>
                          <Icons.Sparkles className="w-4 h-4 text-white" />
                          Extract & Populate Expense
                        </>
                      )}
                    </button>

                    {/* Parser Extracted Dialogue: Ask "Put in which expense" */}
                    <AnimatePresence>
                      {parsedTx && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="bg-indigo-50/70 border-2 border-indigo-200 p-5 rounded-3xl space-y-3 shadow-md"
                        >
                          <div className="flex justify-between items-center border-b border-indigo-100 pb-2">
                            <span className="text-[10px] bg-indigo-600 text-white font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                              AI Extraction Complete
                            </span>
                            <span className="text-[9px] text-indigo-700 font-mono font-bold">
                              Score: {parsedTx.confidenceScore || 0.9}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="bg-white p-2.5 rounded-xl border border-indigo-100 shadow-sm text-slate-800">
                              <span className="text-[9px] text-slate-400 uppercase font-bold block">Extracted Amount</span>
                              <span className="font-extrabold text-indigo-950 text-sm">
                                {formatCurrency(bookingAmount, bookingCurrency)}
                              </span>
                            </div>
                            <div className="bg-white p-2.5 rounded-xl border border-indigo-100 shadow-sm text-slate-800">
                              <span className="text-[9px] text-slate-400 uppercase font-bold block">Inferred Vendor</span>
                              <span className="font-bold text-slate-800 truncate block">{bookingMerchant}</span>
                            </div>
                            <div className="bg-white p-2.5 rounded-xl border border-indigo-100 shadow-sm text-slate-800">
                              <span className="text-[9px] text-slate-400 uppercase font-bold block">Source Channel</span>
                              <span className="font-bold text-slate-800 block">{bookingBank}</span>
                            </div>
                            <div className="bg-white p-2.5 rounded-xl border border-indigo-100 shadow-sm text-slate-800">
                              <span className="text-[9px] text-slate-400 uppercase font-bold block">Posting Date</span>
                              <span className="font-bold text-slate-800 block">{bookingDate}</span>
                            </div>
                          </div>

                          {/* ASK QUESTION HERE: "This app shall ask in which expense to put it" */}
                          <div className="bg-white p-3.5 rounded-2xl border border-indigo-100 space-y-1.5 shadow-sm">
                            <label className="text-[10px] font-extrabold text-indigo-900 uppercase tracking-wide block">
                              ❔ WHICH EXPENSE SHOULD WE PUT THIS UNDER?
                            </label>
                            
                            <select
                              value={selectedBookingCategory}
                              onChange={(e) => setSelectedBookingCategory(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-lg p-2 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
                            >
                              {CATEGORIES_LIST.map(cat => (
                                <option key={cat.id} value={cat.id}>
                                  {cat.name} ({cat.bucket})
                                </option>
                              ))}
                            </select>
                            <p className="text-[9px] text-slate-450 font-bold">
                              System pre-selected normal category based on semantic matching.
                            </p>
                          </div>

                          <div className="flex items-center gap-2 py-1.5 bg-indigo-50/40 border border-indigo-100/50 px-3 py-2 rounded-2xl">
                            <input
                              type="checkbox"
                              id="bookingIsRecurringMain"
                              checked={bookingIsRecurring}
                              onChange={(e) => setBookingIsRecurring(e.target.checked)}
                              className="w-4 h-4 text-indigo-600 bg-white border-slate-350 rounded focus:ring-indigo-500 cursor-pointer"
                            />
                            <label htmlFor="bookingIsRecurringMain" className="text-[11px] font-bold text-slate-700 cursor-pointer flex items-center gap-1 leading-none select-none">
                              <Icons.Repeat className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                              Tag as Monthly Recurring Bill / Subscription
                            </label>
                          </div>

                          <div className="flex gap-2 font-bold text-xs pt-1">
                            <button
                              onClick={() => {
                                setParsedTx(null);
                                setSuccessMessage(null);
                              }}
                              className="flex-1 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 py-2.5 rounded-xl transition-all"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={handleBookSmsTransaction}
                              className="flex-1 bg-indigo-600 hover:bg-indigo-750 text-white py-2.5 rounded-xl transition-all"
                            >
                              Confirm Booking
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}

                {/* VIEW TAB 4: HISTORICAL LEDGER LOGS */}
                {activeTab === 'ledger' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                     <div className="flex justify-between items-center">
                       <h4 className="text-xs font-bold text-slate-550 tracking-wider uppercase">Transactions ledger</h4>
                       <button 
                         onClick={() => {
                           setManDate(new Date().toISOString().split('T')[0]);
                           setManAmount("");
                           setManMerchant("");
                           setShowAddModal(true);
                         }}
                         className="bg-indigo-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl hover:bg-indigo-700 flex items-center gap-1.5 transition-all shadow-sm"
                       >
                         <Icons.Plus className="w-3.5 h-3.5" />
                         Log Manual Add
                       </button>
                     </div>

                    <div className="sticky top-0 bg-[#F3F4F6] py-1 z-10 flex gap-2">
                      <div className="bg-white flex items-center p-2.5 rounded-2xl border border-slate-200 w-full shadow-sm">
                        <Icons.Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search merchant, card, bank... (e.g., LULU)"
                          className="w-full bg-transparent border-none text-xs focus:outline-none text-slate-800 placeholder-slate-400 font-semibold"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
                      {filteredLedger.length === 0 ? (
                        <div className="text-center py-10 bg-white border border-slate-100 rounded-2xl text-slate-450 text-xs shadow-sm font-semibold">
                          No matching transactions. Include letters in query string.
                        </div>
                      ) : (
                        filteredLedger.map((t) => {
                          const cat = CATEGORIES_LIST.find(c => c.id === t.category);
                          return (
                            <div key={t.id} className="p-2.5 rounded-2xl bg-white border border-slate-100 flex items-center justify-between hover:bg-slate-50 text-xs transition-all shadow-sm text-slate-800">
                              <div className="flex items-center gap-2">
                                <div className={`p-1.5 rounded-xl ${t.isExpense ? 'bg-slate-50 text-slate-650' : 'bg-emerald-50 text-emerald-650'}`}>
                                  <ResolveIcon name={cat?.icon || "Coins"} className="w-4 h-4" />
                                </div>
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <p className="font-bold text-slate-800">{t.merchant}</p>
                                    {t.isRecurring && (
                                      <span className="bg-indigo-55 bg-indigo-50 text-indigo-650 text-[7px] font-black px-1 py-0.2 rounded flex items-center gap-0.5 border border-indigo-100 uppercase tracking-wide shrink-0" title="Monthly Recurring Bill">
                                        <Icons.Repeat className="w-2 h-2" />
                                        Recurring
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[9px] text-slate-450 font-medium font-semibold">
                                    {t.date} • {t.monthKey} • {cat?.name} {t.bankName ? `(${t.bankName})` : ''}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className={`font-mono font-bold text-xs ${t.isExpense ? 'text-slate-800' : 'text-emerald-600'}`}>
                                  {t.isExpense ? "-" : "+"} {formatCurrency(t.amount, t.currency || "INR")}
                                </p>
                                <button
                                  onClick={() => handleDeleteTransaction(t.id)}
                                  className="text-red-500 hover:text-red-700 text-[10px] mt-1 font-bold block ml-auto"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </motion.div>
                )}

                {/* VIEW TAB 5: SECURITY SETTINGS */}
                {activeTab === 'settings' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm text-slate-800 space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                          <Icons.ShieldAlert className="w-4.5 h-4.5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-slate-950 uppercase tracking-wider">Device Profile Security</h4>
                          <p className="text-[9px] text-slate-400 font-bold">Manage fingerprint scanning details & custom greetings PINs</p>
                        </div>
                      </div>

                      <div className="space-y-3.5">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block">Authorized Owner Name:</label>
                          <div className="relative">
                            <Icons.User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                            <input
                              type="text"
                              value={ownerName}
                              onChange={(e) => {
                                setOwnerName(e.target.value);
                                localStorage.setItem('HAYAGREEV_OWNER_NAME', e.target.value);
                              }}
                              placeholder="D Srinivasulu"
                              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 p-2 text-xs rounded-xl focus:outline-none focus:border-indigo-600 font-bold text-slate-800 placeholder-slate-400 pl-9 pr-3 py-2.5"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block">6-Digit PIN passcode Lock:</label>
                          <div className="relative">
                            <Icons.KeyRound className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                            <input
                              type="password"
                              maxLength={6}
                              value={passcode}
                              onChange={(e) => {
                                const clean = e.target.value.replace(/\D/g, '').slice(0, 6);
                                setPasscode(clean);
                                localStorage.setItem('HAYAGREEV_PASSCODE', clean);
                              }}
                              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 p-2 text-xs rounded-xl focus:outline-none focus:border-indigo-600 font-mono tracking-widest font-bold text-slate-800 pl-9 py-2.5"
                            />
                          </div>
                          <span className="text-[8px] text-slate-400 font-semibold mt-0.5 block">Defaults to 123456. Set 6 numeric digits.</span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/60 rounded-xl">
                          <div className="space-y-0.5">
                            <span className="text-[11px] font-extrabold text-slate-700 block select-none">Startup Protection Lock</span>
                            <span className="text-[8px] text-slate-400 block font-semibold leading-tight max-w-[190px]">Always prompts for PIN/biometrics verification on launch</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={lockOnStartup}
                            onChange={(e) => {
                              setLockOnStartup(e.target.checked);
                              localStorage.setItem('HAYAGREEV_LOCK_ON_STARTUP', e.target.checked ? 'true' : 'false');
                            }}
                            className="w-4 h-4 text-indigo-600 bg-white border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                          />
                        </div>

                        <div className="pt-1.5">
                          <button
                            onClick={() => {
                              setIsLocked(true);
                              setSuccessMessage("Workspace locked manually!");
                              setTimeout(() => setSuccessMessage(null), 3000);
                            }}
                            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all text-xs shadow-sm"
                          >
                            <Icons.Lock className="w-3.5 h-3.5" />
                            Lock Workspace Now
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

              </div>

              {/* Bottom Nav indicators resembling Android launcher tray */}
              <div className="absolute bottom-0 inset-x-0 h-16 bg-white border-t border-slate-200 py-2 px-1 fill-none flex items-center justify-between z-20">
                <button 
                  onClick={() => setActiveTab('overview')}
                  className={`flex flex-col items-center justify-center flex-1 transition-all ${activeTab === 'overview' ? 'text-indigo-600 scale-105 font-black' : 'text-slate-450 hover:text-slate-700'}`}
                >
                  <Icons.LayoutDashboard className="w-4 h-4" />
                  <span className="text-[8px] font-black mt-1">Overview</span>
                </button>
                <button 
                  onClick={() => setActiveTab('grid')}
                  className={`flex flex-col items-center justify-center flex-1 transition-all ${activeTab === 'grid' ? 'text-indigo-600 scale-105 font-black' : 'text-slate-455 hover:text-slate-700'}`}
                >
                  <Icons.FileSpreadsheet className="w-4 h-4" />
                  <span className="text-[8px] font-black mt-1">Grid Sheet</span>
                </button>
                <button 
                  onClick={() => setActiveTab('sms')}
                  className={`flex flex-col items-center justify-center flex-1 transition-all ${activeTab === 'sms' ? 'text-indigo-600 scale-105 font-black' : 'text-slate-450 hover:text-slate-700'}`}
                >
                  <div className="relative">
                    <Icons.MessageSquareCode className="w-4 h-4" />
                    <span className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
                  </div>
                  <span className="text-[8px] font-black mt-1">AI SMS</span>
                </button>
                <button 
                  onClick={() => setActiveTab('ledger')}
                  className={`flex flex-col items-center justify-center flex-1 transition-all ${activeTab === 'ledger' ? 'text-indigo-600 scale-105 font-black' : 'text-slate-455 hover:text-slate-700'}`}
                >
                  <Icons.History className="w-4 h-4" />
                  <span className="text-[8px] font-black mt-1">Logs</span>
                </button>
                <button 
                  onClick={() => setActiveTab('settings')}
                  className={`flex flex-col items-center justify-center flex-1 transition-all ${activeTab === 'settings' ? 'text-indigo-600 scale-105 font-black' : 'text-slate-450 hover:text-slate-700'}`}
                >
                  <Icons.ShieldCheck className="w-4 h-4" />
                  <span className="text-[8px] font-black mt-1">Security</span>
                </button>
              </div>

              {/* Native Android gesture navigation line */}
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-28 h-1 bg-slate-350 rounded"></div>

                </>
              )}
            </div>
          </div>
        ) : (
          
          /* --- OPTION 2: FULLRESPONSIVE WIDESCREEN TABULAR SPREADSHEET (Gives that awesome deep control layout) --- */
          isLocked ? (
            <div className="w-full min-h-[640px] flex items-center justify-center bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl p-6 my-4 select-none relative">
              {renderLockLayout(false)}
            </div>
          ) : (
            <div id="widescreen_dashboard_shell" className="w-full bg-white rounded-3xl border border-slate-200 p-6 space-y-6 shadow-sm my-4 text-slate-900">
            
            {/* Quick dashboard figures header */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-50 border border-slate-200/60 p-5 rounded-2xl shadow-sm">
                <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">Month Selected Dashboard</span>
                <div className="flex items-center gap-2 mt-2">
                  <Icons.Calendar className="w-5 h-5 text-indigo-600 shrink-0" />
                  <select 
                    id="desktop_month_selector"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="bg-transparent text-lg font-bold tracking-tight text-slate-800 focus:outline-none cursor-pointer"
                  >
                    {MONTH_OPTIONS.map(m => (
                      <option key={m} value={m} className="bg-white text-slate-850 font-semibold">{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/60 p-5 rounded-2xl shadow-sm">
                <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block font-medium">Base Salary Inflow</span>
                <h3 className="text-2xl font-black text-indigo-600 mt-1">
                  {formatCurrency(activeSummary.income, "INR")}
                </h3>
              </div>

              <div className="bg-slate-50 border border-slate-200/60 p-5 rounded-2xl shadow-sm">
                <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block font-medium">Actual Spending (All Buckets)</span>
                <h3 className="text-2xl font-black text-slate-700 mt-1">
                  {formatCurrency(activeSummary.needs + activeSummary.wants + activeSummary.savings, "INR")}
                </h3>
              </div>

              <div className="bg-slate-50 border-2 border-indigo-100 p-5 rounded-2xl shadow-sm">
                <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest block font-extrabold">Reserve Monthly Surplus</span>
                <h3 className="text-2xl font-black text-emerald-600 mt-1">
                  {formatCurrency(activeSummary.income - (activeSummary.needs + activeSummary.wants + activeSummary.savings), "INR")}
                </h3>
              </div>
            </div>

            {/* Split row: Spreadsheet Grid on Left, SMS & Controls on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Spreadsheet section (Rows are categories, Columns are months) */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex justify-between items-center bg-slate-50 p-4.5 rounded-2xl border border-slate-200">
                  <div>
                    <h3 className="text-md font-extrabold text-slate-850 flex items-center gap-1.5">
                      <Icons.FileSpreadsheet className="w-4.5 h-4.5 text-indigo-600" />
                      Facility Month-by-Month Spreadsheet Grid
                    </h3>
                    <p className="text-xs text-slate-450 mt-0.5">Reference cell values across primary periods. Scroll horizontally to view column transitions.</p>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <button 
                      onClick={handleResetToSeeds}
                      className="bg-white hover:bg-slate-50 text-slate-600 font-bold px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm transition"
                    >
                      Reload reference values
                    </button>
                    <button 
                      onClick={() => {
                        setManDate(new Date().toISOString().split('T')[0]);
                        setManAmount("");
                        setManMerchant("");
                        setShowAddModal(true);
                      }}
                      className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                    >
                      <Icons.PlusCircle className="w-3.5 h-3.5 text-white" />
                      Add row entry
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm max-h-[500px]">
                  <table className="w-full text-left text-xs text-slate-700 border-collapse table-auto min-w-[700px]">
                    <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      <tr>
                        <th className="p-3 border-r border-slate-200 sticky left-0 bg-slate-50 z-20 min-w-[170px]">Facility Name</th>
                        <th className="p-3 border-r border-slate-200">Category Bucket</th>
                        <th className="p-3 bg-indigo-50/40 text-indigo-900">Jan 2026</th>
                        <th className="p-3 bg-indigo-50/40 text-indigo-900 font-bold">Feb 2026</th>
                        <th className="p-3 bg-indigo-50/40 text-indigo-900">Mar 2026</th>
                        <th className="p-3">Apr 2026</th>
                        <th className="p-3">May 2026</th>
                        <th className="p-3">Jun 2026</th>
                        <th className="p-3">Jun 2025</th>
                        <th className="p-3">Jul 2025</th>
                        <th className="p-3">Dec 2025</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-medium">
                      {CATEGORIES_LIST.map((cat, rIdx) => (
                        <tr key={cat.id} className="hover:bg-slate-50/80 group select-all">
                          {/* Facility row sticky block */}
                          <td className="p-2.5 font-bold text-slate-800 border-r border-slate-200 sticky left-0 bg-white group-hover:bg-slate-50 z-25 flex items-center gap-1.5 shadow-sm">
                            <ResolveIcon name={cat.icon} className="w-4.5 h-4.5 text-slate-400" />
                            {cat.name}
                          </td>
                          <td className="p-2.5 border-r border-slate-200 text-[10px] font-bold">
                            <span className={`px-2 py-0.5 rounded-lg ${
                              cat.bucket === "Needs" ? "bg-sky-50 text-sky-700 font-bold shadow-sm" :
                              cat.bucket === "Wants" ? "bg-amber-50 text-amber-700 font-bold shadow-sm" :
                              cat.bucket === "Savings" ? "bg-teal-50 text-teal-700 font-bold shadow-sm" : "bg-emerald-50 text-emerald-700 font-bold shadow-sm"
                            }`}>
                              {cat.bucket}
                            </span>
                          </td>
                          
                          {/* Period Columns summaries */}
                          {["Jan 2026", "Feb 2026", "Mar 2026", "Apr 2026", "May 2026", "Jun 2026", "Jun 2025", "Jul 2025", "Dec 2025"].map((colMonth) => {
                            const val = getGridValue(cat.id, colMonth);
                            return (
                              <td 
                                key={colMonth} 
                                onClick={() => {
                                  setSelectedGridCell({ catId: cat.id, monthKey: colMonth });
                                  setManCategory(cat.id);
                                  setManIsExpense(cat.bucket !== "Income");
                                  setShowAddModal(true);
                                }}
                                className={`p-2.5 font-mono cursor-pointer border-r border-slate-200/60 text-right font-medium relative hover:bg-indigo-50/50 ${
                                  ["Jan 2026", "Feb 2026", "Mar 2026"].includes(colMonth) ? "bg-indigo-50/20" : ""
                                }`}
                              >
                                {val === 0 ? (
                                  <span className="text-slate-350 tracking-wide font-normal">—</span>
                                ) : (
                                  <span className={val > 0 && cat.bucket === "Income" ? "text-emerald-600 font-bold" : "text-slate-800"}>
                                    {val.toLocaleString()}
                                  </span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SMS Scanning and Rule compliance panel */}
              <div className="lg:col-span-4 space-y-6">
                {/* Simulated SMS Scanner Drawer widget */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-sm">
                  <div className="flex items-center gap-2">
                    <Icons.Sparkles className="w-5 h-5 text-indigo-604 shrink-0" />
                    <div>
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">SMS Auto-Classify Scan</h4>
                      <p className="text-[10px] text-slate-450 mt-0.5">Automats SMS processing into grid items via Gemini AI</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-slate-450 uppercase tracking-widest leading-none">Test standard bank SMS logs:</p>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                      {SIMULATED_SMS_TEMPLATES.map((tmpl, idx) => (
                        <button
                          key={idx}
                          onClick={() => handlePickSmsTemplate(tmpl)}
                          className="bg-white hover:bg-slate-100 text-[10px] p-2 rounded-xl text-left truncate transition-all font-semibold leading-relaxed border border-slate-200 text-slate-700"
                        >
                          <span className="block text-indigo-600 font-bold text-[8px]">{tmpl.bankName} API</span>
                          {tmpl.description}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-450 uppercase tracking-widest">Type or paste raw phone SMS text body:</label>
                    <textarea 
                      value={pastedSms}
                      onChange={(e) => setPastedSms(e.target.value)}
                      placeholder="Paste text like: 'Transaction info: AED 350 spent on Mawarid card'..."
                      className="w-full h-24 bg-white border border-slate-200 p-2.5 text-xs rounded-xl focus:outline-none focus:border-indigo-600 text-slate-800 placeholder-slate-400 resize-none font-medium text-slate-800 placeholder-slate-400"
                    />
                  </div>

                  <button 
                    onClick={() => handleParseSms(pastedSms)}
                    disabled={isParsing || !pastedSms.trim()}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 font-bold text-xs py-2.5 rounded-xl transition-all shadow text-white flex justify-center items-center gap-2"
                  >
                    {isParsing ? "Analyzing Text via Gemini AI..." : "Extract & Classify Transaction"}
                  </button>

                  <AnimatePresence>
                    {parsedTx && (
                      <motion.div 
                        initial={{ opacity: 0, y: 5 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        className="bg-white border border-indigo-205 p-4 rounded-xl space-y-3 shadow-lg"
                      >
                        <h5 className="text-[10px] font-extrabold text-indigo-650 uppercase tracking-wide border-b border-slate-200 pb-1.5">
                          Inferred Result:
                        </h5>

                        <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold text-slate-700">
                          <div>
                            <span className="text-[8px] text-slate-450 uppercase block">Amount Value</span>
                            <span className="font-mono font-bold text-slate-800">{formatCurrency(bookingAmount, bookingCurrency)}</span>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-450 uppercase block">Merchant</span>
                            <span className="font-bold truncate select-all text-slate-800 block">{bookingMerchant}</span>
                          </div>
                        </div>

                        {/* Dropdown question selector: Put in which category */}
                        <div className="bg-slate-50 p-2.5 rounded border border-slate-200 space-y-1">
                          <label className="text-[9px] font-mono font-black text-amber-600 uppercase block">
                            ❔ In which expense to put this under?
                          </label>
                          <select 
                            value={selectedBookingCategory}
                            onChange={(e) => setSelectedBookingCategory(e.target.value)}
                            className="bg-white border border-slate-200 text-[11px] p-2 w-full rounded focus:outline-none focus:border-indigo-605 font-extrabold text-slate-800 cursor-pointer"
                          >
                            {CATEGORIES_LIST.map(cat => (
                              <option key={cat.id} value={cat.id}>
                                {cat.name} ({cat.bucket})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-2 py-1 bg-indigo-50/40 border border-indigo-100/50 p-2 rounded-xl">
                          <input
                            type="checkbox"
                            id="bookingIsRecurringSidebar"
                            checked={bookingIsRecurring}
                            onChange={(e) => setBookingIsRecurring(e.target.checked)}
                            className="w-3.5 h-3.5 text-indigo-600 bg-white border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                          />
                          <label htmlFor="bookingIsRecurringSidebar" className="text-[10px] font-bold text-slate-700 cursor-pointer flex items-center gap-1 leading-none select-none">
                            <Icons.Repeat className="w-3 h-3 text-indigo-600 animate-pulse" />
                            Monthly Recurring
                          </label>
                        </div>

                        <div className="flex gap-2 text-xs pt-1">
                          <button 
                            onClick={() => {
                              setParsedTx(null);
                              setPastedSms("");
                            }}
                            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 p-2 rounded-lg font-bold"
                          >
                            Reset
                          </button>
                          <button 
                            onClick={handleBookSmsTransaction}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg font-bold transition-all"
                          >
                            Confirm Booking
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* 50-30-20 Rules dashboard targets tracking */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-sm">
                  <h4 className="text-xs font-black text-slate-850 uppercase tracking-wider flex items-center gap-1.5">
                    <Icons.ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0" />
                    50-30-20 Compliance Advisor
                  </h4>

                  <div className="space-y-4 text-xs font-semibold">
                    
                    {/* Needs */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sky-700 flex items-center gap-1 text-[11px] font-bold">
                          <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
                          Needs (Rent, Loan, Education, Groceries)
                        </span>
                        <span className="font-mono text-slate-800">{formatCurrency(activeSummary.needs, "INR")}</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded overflow-hidden">
                        <div 
                          className="bg-sky-500 h-full transition-all"
                          style={{ width: `${Math.min(100, activeSummary.income > 0 ? (activeSummary.needs / activeSummary.income)*100 : 0)}%` }}
                        ></div>
                      </div>
                      <p className="text-[10px] text-slate-450 font-medium">
                        Budget target: {formatCurrency(guidelineBreakdown.needs, "INR")} (50% max)
                      </p>
                    </div>

                    {/* Wants */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-amber-700 flex items-center gap-1 text-[11px] font-bold">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                          Wants (Clothing, Hotel, Music, Travel)
                        </span>
                        <span className="font-mono text-slate-800">{formatCurrency(activeSummary.wants, "INR")}</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded overflow-hidden">
                        <div 
                          className="bg-amber-500 h-full transition-all"
                          style={{ width: `${Math.min(100, activeSummary.income > 0 ? (activeSummary.wants / activeSummary.income)*100 : 0)}%` }}
                        ></div>
                      </div>
                      <p className="text-[10px] text-slate-455 font-medium">
                        Budget target: {formatCurrency(guidelineBreakdown.wants, "INR")} (30% max)
                      </p>
                    </div>

                    {/* Savings */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-teal-700 flex items-center gap-1 text-[11px] font-bold">
                          <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                          Savings (NRE Deposits, Chit funds, Policies)
                        </span>
                        <span className="font-mono text-slate-800">{formatCurrency(activeSummary.savings, "INR")}</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded overflow-hidden">
                        <div 
                          className="bg-teal-500 h-full transition-all"
                          style={{ width: `${Math.min(100, activeSummary.income > 0 ? (activeSummary.savings / activeSummary.income)*100 : 0)}%` }}
                        ></div>
                      </div>
                      <p className="text-[10px] text-slate-455 font-medium">
                        Asset growth target: {formatCurrency(guidelineBreakdown.savings, "INR")} (20% min)
                      </p>
                    </div>

                    <div className="pt-2">
                      <button 
                        onClick={handleExportJSON}
                        className="w-full select-none bg-white hover:bg-slate-50 text-[10px] p-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold shadow-sm transition flex items-center justify-center gap-1.5"
                      >
                        <Icons.Database className="w-3.5 h-3.5 text-slate-500" />
                        Export local database Backup (JSON)
                      </button>
                    </div>
                  </div>
                </div>

                {/* 🔒 OWNER SECURITY & BIOMETRIC CONTROL PANEL */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-sm text-slate-900">
                  <div className="flex items-center gap-2">
                    <Icons.ShieldAlert className="w-5 h-5 text-indigo-700 shrink-0 animate-pulse" />
                    <div>
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Security & Profiles Config</h4>
                      <p className="text-[10px] text-slate-450 mt-0.5">Define authorized PIN and fingerprint scanning behavior</p>
                    </div>
                  </div>

                  <div className="space-y-3.5 text-xs">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-450 uppercase tracking-widest block font-medium">Authorized Owner Name:</label>
                      <div className="relative">
                        <Icons.User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          value={ownerName}
                          onChange={(e) => {
                            setOwnerName(e.target.value);
                            localStorage.setItem('HAYAGREEV_OWNER_NAME', e.target.value);
                          }}
                          placeholder="D Srinivasulu"
                          className="w-full bg-white border border-slate-200 p-2 text-xs rounded-xl focus:outline-none focus:border-indigo-600 font-bold select-all text-slate-800 placeholder-slate-400 pl-9 py-2.5"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-450 uppercase tracking-widest block font-medium">6-Digit PIN Passcode:</label>
                      <div className="relative">
                        <Icons.KeyRound className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                        <input
                          type="password"
                          maxLength={6}
                          value={passcode}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                            setPasscode(val);
                            localStorage.setItem('HAYAGREEV_PASSCODE', val);
                          }}
                          className="w-full bg-white border border-slate-200 p-2 text-xs rounded-xl focus:outline-none focus:border-indigo-600 font-mono tracking-widest font-bold text-slate-800 pl-9 py-2.5"
                        />
                      </div>
                      <p className="text-[8px] text-slate-400 font-semibold mt-0.5">Numeric password only. Defaults to 123456.</p>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-white border border-slate-150 rounded-xl">
                      <div>
                        <span className="text-[11px] font-extrabold text-slate-700 block">Startup Protection Lock</span>
                        <span className="text-[8px] text-slate-400 block font-semibold leading-tight max-w-[190px]">Always prompts for security PIN on initialization</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={lockOnStartup}
                        onChange={(e) => {
                          setLockOnStartup(e.target.checked);
                          localStorage.setItem('HAYAGREEV_LOCK_ON_STARTUP', e.target.checked ? 'true' : 'false');
                        }}
                        className="w-4 h-4 text-indigo-600 bg-white border-slate-350 rounded focus:ring-indigo-505 cursor-pointer"
                      />
                    </div>

                    <div className="pt-1.5 flex gap-2">
                      <button
                        onClick={() => {
                          setIsLocked(true);
                          setSuccessMessage("Workspace locked manually!");
                          setTimeout(() => setSuccessMessage(null), 3050);
                        }}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all text-xs shadow-sm"
                      >
                        <Icons.Lock className="w-3.5 h-3.5" />
                        Lock App Now
                      </button>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
          )
        )}

      </main>

      {/* --- CELL/TRANSACTION ENTRY DIALOG MODAL (Add details seamlessly) --- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-sm text-slate-800 relative shadow-xl space-y-4" id="manual_dialog_overlay">
            
            <button 
              onClick={() => {
                setShowAddModal(false);
                setSelectedGridCell(null);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-all p-1"
            >
              <Icons.X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-lg font-black text-slate-850 flex items-center gap-1.5">
                <Icons.PlusCircle className="w-5 h-5 text-indigo-650" />
                {selectedGridCell ? `Add cell details: ${MONTH_OPTIONS.find(m => m === selectedGridCell.monthKey) || selectedMonth}` : "Add transaction"}
              </h3>
              <p className="text-xs text-slate-450 mt-0.5">
                {selectedGridCell 
                  ? `Logged to category row "${CATEGORIES_LIST.find(c => c.id === manCategory)?.name}"`
                  : "Input manual booking facility cells"}
              </p>
            </div>

            <form onSubmit={handleAddManualTransaction} className="space-y-3 text-xs">
              
              {!selectedGridCell && (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Category row:</label>
                  <select
                    value={manCategory}
                    onChange={(e) => setManCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl p-2.5 text-xs font-bold text-slate-850 focus:outline-none cursor-pointer"
                  >
                    {CATEGORIES_LIST.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name} ({cat.bucket})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Flow Type:</label>
                  <select
                    value={manIsExpense ? "true" : "false"}
                    onChange={(e) => setManIsExpense(e.target.value === "true")}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl p-2.5 text-xs font-bold text-slate-850 focus:outline-none cursor-pointer"
                  >
                    <option value="true">Debit/Spend</option>
                    <option value="false">Credit/Inflow</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Source bank:</label>
                  <select
                    value={manBank}
                    onChange={(e) => setManBank(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl p-2.5 text-xs font-bold text-slate-850 focus:outline-none cursor-pointer"
                  >
                    <option value="Other">Other/Net</option>
                    <option value="DIB">DIB CC</option>
                    <option value="Mawarid">Mawarid Spend</option>
                    <option value="HDFC">HDFC bank</option>
                    <option value="SBI">SBI bank</option>
                    <option value="Cash">Cash flow</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Currency:</label>
                  <select
                    value={manCurrency}
                    onChange={(e) => setManCurrency(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 rounded-xl p-2.5 text-xs font-bold text-slate-850 focus:outline-none cursor-pointer"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="AED">AED (AED)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Amount (Value):</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 font-bold font-mono">
                      {manCurrency === "USD" ? "$" : manCurrency === "EUR" ? "€" : manCurrency === "AED" ? "Dh" : "₹"}
                    </span>
                    <input
                      type="number"
                      step="any"
                      required
                      value={manAmount}
                      onChange={(e) => setManAmount(e.target.value)}
                      placeholder="e.g. 13200 or 9364"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 p-2.5 pl-6 text-xs rounded-xl text-slate-800 placeholder-slate-400 font-mono font-bold focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Merchant / Target vendor:</label>
                <input
                  type="text"
                  required
                  value={manMerchant}
                  onChange={(e) => setManMerchant(e.target.value)}
                  placeholder="e.g. Al Ghurair / School Fee center"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 p-2.5 text-xs rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Transaction Date:</label>
                  <input
                    type="date"
                    required
                    value={manDate}
                    onChange={(e) => setManDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 p-2.5 text-xs rounded-xl text-slate-850 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Optional Remarks / Memo:</label>
                <input
                  type="text"
                  value={manNotes}
                  onChange={(e) => setManNotes(e.target.value)}
                  placeholder="e.g. Ref No: 991823"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-600 p-2.5 text-xs rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 py-1 bg-indigo-50/40 border border-indigo-100/50 p-2.5 rounded-xl">
                <input
                  type="checkbox"
                  id="manIsRecurring"
                  checked={manIsRecurring}
                  onChange={(e) => setManIsRecurring(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 bg-white border-slate-350 rounded focus:ring-indigo-500 cursor-pointer"
                />
                <label htmlFor="manIsRecurring" className="text-[11px] font-bold text-slate-700 cursor-pointer flex items-center gap-1 leading-none select-none">
                  <Icons.Repeat className="w-3.5 h-3.5 text-indigo-600" />
                  Monthly Recurring Bill/Subscription
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setSelectedGridCell(null);
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2.5 rounded-xl transition"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl transition shadow"
                >
                  Save to Cell
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Humble credit line in margins according to rules */}
      <footer className="bg-slate-50 border-t border-slate-200 py-6 text-center text-[10px] text-slate-450 font-bold tracking-wider">
        HAYAGREEV LEDGER SYSTEM • CLIENT-SIDE PRIVATE VAULT STORAGE • SECURE GEMINI INTEGRATION
      </footer>

    </div>
  );
}
