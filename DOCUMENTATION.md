# HAYAGREEV SMART LEDGER
## Master Documentation: BRD, Technical Specifications, Functional Flows, and Strategic Sales Proposal

---

## SECTION 1: EXECUTIVE SALESHOUSE & VALUE PROPOSITION
### 1.1 Executive Summary
In today's digital era, personal wealth management is plagued by friction. Traditional budgeting applications require tedious manual entry, suffer from complex interfaces, and frequently compromise user privacy by connecting to central bank aggregators. 

**HAYAGREEV Smart Ledger** is a premium, privacy-first, on-device financial tracking solution mimicking the high-fidelity tactile experience of a modern Android app. Operating on the core **50-30-20 budget guidelines** (Needs, Wants, Savings), HAYAGREEV streamlines tracking through **intelligent SMS template parsing** and **local security sandboxing** (featuring custom 6-digit PIN validation and biometric biometric/fingerprint simulation). By keeping 100% of the ledger state stored within the user's secure browser containment (LocalStorage), HAYAGREEV guarantees that nobody—not even any central server—sees the user's records.

### 1.2 Core Market Pain Points & Solutions
| Pain Point | HAYAGREEV Solution |
| :--- | :--- |
| **Data Privacy Violations** | **Zero-Server Storage:** All transactions, lock patterns, and configurations are stored in isolated local storage on-device. No register data is syndicated. |
| **Manual Friction** | **AI-Powered SMS Parser:** Users copy and paste standard bank alert transaction SMS strings, automatically parsing and categorizing them instantaneously into the journal. |
| **Overwhelming Dashboards** | **Structured 50-30-20 Visual Grid:** Immediate visual feedback grouped into Needs ($50\%$), Wants ($30\%$), and Savings ($20\%$) limits with interactive indicators. |
| **Unauthorized Access** | **Biometric & PIN Enclave:** Custom lockouts with biometric verification and numeric keys to secure private account ledger ledgers. |

### 1.3 Target Audience
* **High Net Worth Individuals & Privacy Purists:** Users demanding extreme financial discretion.
* **Professionals (50-30-20 Proponents):** Active practitioners of the 50-30-20 budget framework seeking structured visualizations.
* **Mobile-First Trackers:** Users seeking a clean, fluid smartphone experience mirrored seamlessly onto widescreen configurations.

---

## SECTION 2: BUSINESS REQUIREMENTS DOCUMENT (BRD)
### 2.1 Project Purpose & Business Objectives
The primary purpose of the HAYAGREEV Smart Ledger is to provide an secure on-device workspace that converts unstructured text (e.g. transactional SMS logs) into highly structured tabular ledgers while enforcing modern security and rigorous budget pacing.

* **Key Objective 1:** Maintain sub-100ms lag on layout rendering and high-contrast styling.
* **Key Objective 2:** Secure zero leak of financial details to remote databases for offline compliance.
* **Key Objective 3:** Standardize user authentication protocols using a localized simulated security profile.

### 2.2 Scope of the System
The current implementation encompasses:
1. **Security Layer:** Enforces password entry before exposing any dashboard or ledger view. Supports manual locking and customized biometrics scanner verification.
2. **Interactive Overview Tab:** Displays core metrics, cumulative ledger values, actual ratios compared against the customized 50-30-20 limit, and graphic chart analytics.
3. **Grid Ledger Tab:** Custom interactive spreadsheet with filtering, full search capabilities, and sorting options across Category, Amount, Type, and Date.
4. **AI SMS Parser Tab:** Standardized parsing sandbox with pre-loaded mock bank messages (credit, debit, ATM, transfer) that resolves transaction details instantly.
5. **Ledger Log Tab:** Historical entry list with delete triggers and manual entry triggers.
6. **Security Profile Config Tab:** Custom management screen allowing authorization settings adjustments: Owner Name, 6-digit numeric PIN, and startup protection checks.

### 2.3 Non-Functional Requirements
* **Performance:** Average transaction parsing latency under 200 milliseconds.
* **Scalability:** Local database capable of handling up to 5,000 localized transactional lines in local storage with zero screen jitter.
* **Security:** Crypto-safe 6-digit storage using localized state keys (`HAYAGREEV_PASSCODE`).
* **Usability:** 100% functional on mobile devices with touch targets of at least 44px, and fully readable in high-contrast visual dark interfaces.

---

## SECTION 3: TECHNICAL ARCHITECTURE & SYSTEMS SPECIFICATION
### 3.1 Technology Stack
HAYAGREEV is built utilizing a high-efficiency client-side engineering design:
* **UI Engine:** React 18+ (TSX)
* **Build tool:** Vite
* **Styling Framework:** Tailwind CSS with premium dark theme modifiers
* **Animation Core:** Framer Motion (Framer package wrapper)
* **Icon Set:** Lucide React Icons
* **Data Visualization:** Pure SVG Responsive Graphics Charts

### 3.2 Secure Client-Side Isolation Layer
Unlike remote SaaS applications where data is transmitted over the web, HAYAGREEV utilizes a decoupled state-action container pattern that directly bridges to `window.localStorage`. 

```
                                +-----------------------------+
                                |      HAYAGREEV Web App      |
                                +-----------------------------+
                                               |
                     +-------------------------+-------------------------+
                     |                                                   |
                     v                                                   v
         +-----------------------+                           +-----------------------+
         |     Security State    |                           |  Ledger State Monitor |
         +-----------------------+                           +-----------------------+
                     |                                                   |
        +------------+------------+                         +------------+------------+
        |   Owner Profile Name    |                         | Transaction Entries ARY |
        |   6-digit Passcode PIN  |                         | 50-30-20 Balance limits |
        +------------+------------+                         +------------+------------+
                     |                                                   |
                     +-------------------------+-------------------------+
                                               |
                                               v
                                +-----------------------------+
                                |   On-Device LocalStorage    |
                                +-----------------------------+
```

### 3.3 SMS Parser Logic Engine
The parser utilizes strict regular expressions to scan and resolve unstructured texts into structured records. The parsing engine catches standard banking alert paradigms, such as:
1. `(Debit|Paid|Spent) [Rs\.\$]*([\d,]+.*?)\s` (Amount and Type identification)
2. `(at|on|to|for) (.*?)(On|at|Ref)` (Merchant and Location identification)
3. `(Credit|Received|Deposited) [Rs\.\$]*([\d,]+.*?)\s` (Credit categorization)

---

## SECTION 4: FUNCTIONAL FLOW SPECIFICATIONS
This section details step-by-step user interaction maps and operations.

### 4.1 Flow Chart: User Authentication & Verification Loop

```
[ User Launches HAYAGREEV App ]
               |
               v
  Check "Startup Protection"
  Is Lock Enabled (Default Yes)
       /               \
    (Yes)              (No) 
     /                   \
    v                     v
[ Show SECURE LOCK SCREEN ]   [ Enter App Dashboard Directly ]
    |
    +-----> Enter 6-Digit PIN 
    |             |
    |             +---> Matches 'Passcode'?
    |                       |         \
    |                     (Yes)       (No) ---> [ Show Incorrect PIN Shake ]
    |                       |
    |                       v
    |                 [ Unlock App ]
    |
    +-----> Click Fingerprint Scanner
                  |
                  v
       [ Verify ridge patterns ]
                  |
                  v
       [ Unlock App / Enter Dashboard ]
```

### 4.2 Use Case Walkthrough: Automatically Registering an SMS Transaction
1. **Initialization:** The user copies an SMS alert received on their phone or clicks on one of the pre-loaded SMS template buttons (e.g. standard debit notification).
2. **Action:** User pastes text into the **AI SMS Parser console** slot.
3. **Internal Compilation:** The local text engine isolates variables:
   * **Amount:** e.g., $150.00
   * **Merchant Name:** e.g., "Whole Foods"
   * **Type:** Debit/Expense
   * **Suggested Category:** "Needs" (auto-identified based on standard grocery flags)
4. **Validation:** The user verifies details, updates fields if desired, and clicks "Inject to Ledger".
5. **Persistence:** The transaction is pushed to the index array list, triggers a dynamic storage refresh write, and updates the cumulative totals instantly.

---

## SECTION 5: MASTER PROJECT ROADMAP & IMPLEMENTATION PHASES

The deployment of HAYAGREEV Smart Ledger is structured into 3 distinct operational horizons:

```
  PHASE 1: Core Privacy Lock       PHASE 2: Collaborative Sync       PHASE 3: Native Packaging
  (Current Accomplished)           (Target: Next Qtr)                (Target: Year-End)
  
  +--------------------------+     +--------------------------+     +--------------------------+
  | - 50-30-20 Grid Sheets   |     | - Firebase auth security |     | - Android APK Compiler   |
  | - Local sandbox PIN      |     | - Ledger Sync across multi |   | - Real Biometrics (Web)  |
  | - On-device simulation   | --> |   devices for accounts   | --> | - Offline sync queues   |
  | - Standard SMS template  |     | - Customizable budgets   |     | - Direct push-to-pay     |
  |   parser engines         |     | - Excel/CSV Exports      |     |   triggers alerts        |
  +--------------------------+     +--------------------------+     +--------------------------+
```

### Phase 1: On-Device Secure Sandbox (Current Ready State)
* **Features:** 50-30-20 automatic calculation, manual lock screen, numeric PIN pad, biometric scanner feedback loop, LocalStorage storage, and RegEx transaction converter.
* **Outcome:** Pristine, offline-first application requiring zero host deployment or API endpoints.

### Phase 2: Cloud Sync & Group Sharing (Pre-Production Upgrade)
* **Features:** Optional Firestore sync integration. Allows a user to back up data behind a master firestore login without compromising the clean, lightweight layout.
* **Outcome:** Group accounts sharing (e.g. husband and wife real-time ledger pooling).

### Phase 3: Android Native Packaging (APK Compilation)
* **Features:** Wrapping React/Vite assets via Capacitor or Cordova to create an installable Android Application Package (APK). Utilizes device-native touch listeners and biometric prompts.
* **Outcome:** Installable native Android ledger on handsets.

---

## SECTION 6: PRODUCT DOCUMENTATION FAQ
### Q1: Is my transaction data safe?
Yes. Absolutely zero packets containing transaction metadata are exported upstream. All computation is handled locally inside the isolated container and stored in your device's Sandbox storage.

### Q2: How can I change the default lock security password?
Go to the **Security** tab, update the Authorized Owner Name or 6-digit PIN block, and save. The change takes effect instantly. The default access passcode is `123456`.

### Q3: What is the benefit of the 50-30-20 layout?
It divides your money into three buckets: 50% for Needs (groceries, bills), 30% for Wants (restaurants, shopping), and 20% for Savings/Debt. HAYAGREEV recalculates these pools live on every ledger injection so you know exactly where you stand.
