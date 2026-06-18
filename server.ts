import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini SDK with recommended user agent
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!geminiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("GEMINI_API_KEY is not set. All SMS parsing will use the fallback regex parse engine.");
      throw new Error("GEMINI_API_KEY env variable is required");
    }
    geminiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return geminiClient;
}

// Fallback high-utility regex parser when Gemini API key is not present or fails
function fallbackLocalParse(text: string) {
  const norm = text.toLowerCase();
  let amount = null;
  let currency = "INR";
  let merchant = "Unknown Merchant";
  let isExpense = true;
  let bankName = "Other";
  let suggestedCategory = "Any other purchases";

  // Check currency
  if (norm.includes("aed") || norm.includes("dhs") || norm.includes("dh ") || norm.includes("dirham")) {
    currency = "AED";
  } else if (norm.includes("usd") || norm.includes("$") || norm.includes("dollar")) {
    currency = "USD";
  } else if (norm.includes("eur") || norm.includes("euro") || norm.includes("€")) {
    currency = "EUR";
  } else if (norm.includes("inr") || norm.includes("rs") || norm.includes("rupee") || norm.includes("₹")) {
    currency = "INR";
  }

  // Parse amount: e.g. "aed 250.00", "rs. 5,000", "credited inr 500", "$85.00"
  // Look for decimals/currency values
  const amtRegex = /(?:aed|inr|rs|usd|dh|dhs|debited|credited|spent|withdrawn|dollar|euro|€|\$)\.?\s*([0-9,]+(?:\.[0-9]{2})?)/i;
  const match = norm.match(amtRegex);
  if (match && match[1]) {
    amount = parseFloat(match[1].replace(/,/g, ''));
  } else {
    // General number extraction
    const genMatch = text.match(/\b\d+(?:,\d+)*(?:\.\d{2})?\b/);
    if (genMatch) {
      amount = parseFloat(genMatch[0].replace(/,/g, ''));
    }
  }

  // Detect Bank
  if (norm.includes("hdfc")) {
    bankName = "HDFC";
  } else if (norm.includes("sbi")) {
    bankName = "SBI";
  } else if (norm.includes("dib") || norm.includes("dubai islamic")) {
    bankName = "DIB";
  } else if (norm.includes("mawarid")) {
    bankName = "Mawarid";
  }

  // Detect Type (Expense vs Income)
  if (norm.includes("credited") || norm.includes("added to") || norm.includes("received") || norm.includes("salary")) {
    isExpense = false;
  }

  // Detect Merchant & Category
  if (norm.includes("carrefour") || norm.includes("groce") || norm.includes("lulu") || norm.includes("market") || norm.includes("hypermarket")) {
    merchant = "Supermarket";
    suggestedCategory = "Groceries";
  } else if (norm.includes("school") || norm.includes("kindergarten")) {
    merchant = "School";
    suggestedCategory = "School Fee";
  } else if (norm.includes("tuition") || norm.includes("tution") || norm.includes("class")) {
    merchant = "Tuition Center";
    suggestedCategory = "Tution Fee";
  } else if (norm.includes("music") || norm.includes("piano") || norm.includes("guitar")) {
    merchant = "Music Academy";
    suggestedCategory = "Music Fee";
  } else if (norm.includes("rent") || norm.includes("landlord")) {
    merchant = "Home Rent";
    suggestedCategory = "Rent";
  } else if (norm.includes("interest") || norm.includes("loan") || norm.includes("emi")) {
    merchant = "Personal Loan";
    suggestedCategory = "Personal Loan";
  } else if (norm.includes("dewa") || norm.includes("utility") || norm.includes("electricity") || norm.includes("water") || norm.includes("du") || norm.includes("etisalat") || norm.includes("phone bill")) {
    merchant = "Utility Provider";
    suggestedCategory = "Utilities";
  } else if (norm.includes("petrol") || norm.includes("fuel") || norm.includes("enoc") || norm.includes("adnoc") || norm.includes("gas station")) {
    merchant = "Petrol Pump";
    suggestedCategory = "FUel CAr Exp";
  } else if (norm.includes("swetha")) {
    merchant = "Swetha Transfer";
    suggestedCategory = "To Swetha IND Acnt";
  } else if (norm.includes("amma") || norm.includes("mother")) {
    merchant = "To AMMA Transfer";
    suggestedCategory = "To AMMA";
  } else if (norm.includes("chit") || norm.includes("mamaiah")) {
    merchant = "Chit fund";
    suggestedCategory = "Chit Mamaiah";
  } else if (norm.includes("salary") || norm.includes("credited a/c *") || norm.includes("remittance")) {
    merchant = "Employer";
    suggestedCategory = "Salary";
  }

  return {
    amount: amount || 0,
    currency,
    merchant,
    bankName,
    date: new Date().toISOString().split('T')[0],
    isExpense,
    suggestedCategory,
    confidenceScore: 0.7,
    parseMethod: "regex"
  };
}

// API endpoint for parsing SMS via Gemini
app.post("/api/sms-parse", async (req, res) => {
  const { message } = req.body;
  if (!message || typeof message !== "string") {
    res.status(400).json({ error: "No message string provided" });
    return;
  }

  try {
    const ai = getGemini();
    console.log("Parsing SMS using server-side Gemini 3.5-flash...");

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are an expert transaction SMS parser for the HAYAGREEV expense app.
Parse the following SMS message from a mobile phone and return a JSON structured transaction:
"${message}"

If the SMS is not clear, use safe assumptions. The date of the transaction should be in format 'YYYY-MM-DD'. If year is missing default to 2026.
Identify if it is a credit (income, salary, refund) or debit (purchase, debit card usage, cash withdraw, CC payment). If credit, isExpense must be false.
Identify the bank/source (e.g., DIB, Mawarid, HDFC, SBI).
Identify the currency accurately: Choose from 'INR', 'AED', 'USD', or 'EUR'. If dollar or "$" is seen, return 'USD'. If Euro or "€" is seen, return 'EUR'. If Dirhams, Dh, or AED is seen, return 'AED'. If Rupees, Rs., ₹, or INR is seen, return 'INR'.
Carefully map the transaction to one of these EXACT allowed categories in the budget tracker based on its nature:
- 'Salary'
- 'Personal Loan'
- 'School Fee'
- 'Tution Fee'
- 'Music Fee'
- 'Rent'
- 'House Hold Exp'
- 'Utilities'
- 'Groceries'
- 'Monthy Term Insurance'
- 'House India Exp'
- 'FUel CAr Exp'
- 'Clothing-Hotel-Misc'
- 'Health Care'
- 'HDFC NRE'
- 'SBI NRE'
- 'To Swetha IND Acnt'
- 'Any other purchases'
- 'Hndloan RTNs'
- 'Medical Exp'
- 'Chit Mamaiah'
- 'India Investments'
- 'India Travel Exp'
- 'Kids INs Policy'
- 'Hand Loans Given'
- 'Given Hndloan Recvd'
- 'DIB CC'
- 'Mawarid CC'
- 'MPL Rent'
- 'To AMMA'

Provide the best guess matching one of those categories strictly.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            amount: { type: Type.NUMBER, description: "Raw transaction value. For example, 13200 or 850." },
            currency: { type: Type.STRING, description: "Currency of transaction. Choose strictly from 'INR', 'AED', 'USD', 'EUR'." },
            merchant: { type: Type.STRING, description: "Name of the shop, person, or transfer target." },
            bankName: { type: Type.STRING, description: "Source bank if explicit like HDFC, SBI, DIB, or Mawarid. If not apparent, 'Other'." },
            date: { type: Type.STRING, description: "ISO formatted date YYYY-MM-DD" },
            isExpense: { type: Type.BOOLEAN, description: "True if it was a debit, payment, withdrawal, or expense. False if it was income, credit, or deposit." },
            suggestedCategory: { type: Type.STRING, description: "The EXACT category name in HAYAGREEV that fits this transaction." },
            confidenceScore: { type: Type.NUMBER, description: "A float score from 0.0 to 1.0 indicating parser confidence." }
          },
          required: ["amount", "isExpense", "suggestedCategory"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json({
      ...parsedData,
      parseMethod: "gemini"
    });

  } catch (err: any) {
    console.warn("Gemini parsing failed or key not configured. Using high-grade local regex parser instead: ", err.message);
    const fallbackData = fallbackLocalParse(message);
    res.json(fallbackData);
  }
});

// Configure Vite middleware or Static Server depending on deployment stage
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server mounted as Express middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production assets from client bundle.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`HAYAGREEV Web Engine active on http://localhost:${PORT}`);
  });
}

startServer();
