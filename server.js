import express from "express";
import path from "path";
import dotenv from "dotenv";
import Stripe from "stripe";
import crypto from "crypto";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve the website from /public
app.use(express.static(path.join(__dirname, "public")));

// ---------------- Eligibility Engine (no mention of AI on frontend) ----------------
app.post("/api/eligibility-check", (req, res) => {
  try {
    const {
      fullName,
      nationality,
      destinationInterest,
      age,
      education,
      experienceYears,
      englishLevel,
      budgetAed
    } = req.body;

    let score = 0;

    // Age
    const ageNum = Number(age || 0);
    if (ageNum >= 18 && ageNum <= 30) score += 25;
    else if (ageNum <= 40) score += 18;
    else if (ageNum <= 50) score += 10;

    // Education
    if (education === "masters") score += 20;
    else if (education === "bachelors") score += 15;
    else if (education === "diploma") score += 10;

    // Experience
    const exp = Number(experienceYears || 0);
    if (exp >= 5) score += 20;
    else if (exp >= 2) score += 12;
    else if (exp >= 1) score += 8;

    // English
    if (englishLevel === "advanced") score += 20;
    else if (englishLevel === "intermediate") score += 12;
    else if (englishLevel === "basic") score += 6;

    // Budget (AED)
    const bud = Number(budgetAed || 0);
    if (bud >= 15000) score += 15;
    else if (bud >= 8000) score += 10;
    else if (bud >= 4000) score += 5;

    // Recommendation mapping
    const normalizedInterest = String(destinationInterest || "").toLowerCase();
    let recommended = "Portugal";
    if (normalizedInterest.includes("uae")) recommended = "UAE";
    else if (score >= 75) recommended = "Portugal";
    else if (score >= 60) recommended = "Serbia";
    else if (score >= 45) recommended = "Albania";
    else recommended = "Belarus";

    const message =
      score >= 70
        ? "You look well-positioned. A consultation can confirm the best route and documents."
        : score >= 50
        ? "You may be eligible depending on your documents and job profile. Let’s verify details."
        : "Your profile may need strengthening. We can advise improvements and alternatives.";

    return res.json({
      ok: true,
      score,
      recommendedCountry: recommended,
      note: message,
      lead: { fullName, nationality, destinationInterest }
    });
  } catch (e) {
    return res.status(500).json({ ok: false, error: "Eligibility check failed." });
  }
});

// ---------------- Stripe (UAE & other nationalities) ----------------
const stripeKey = process.env.STRIPE_SECRET_KEY || "";
const stripe = stripeKey ? new Stripe(stripeKey) : null;

app.post("/api/pay/stripe/create-session", async (req, res) => {
  try {
    if (!stripe) return res.status(400).json({ ok: false, error: "Stripe not configured." });

    const { amountAed, packageName, customerEmail } = req.body;
    const amount = Number(amountAed);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ ok: false, error: "Invalid amount." });
    }

    const successUrl = process.env.STRIPE_SUCCESS_URL || `${process.env.BASE_URL || ""}/checkout.html?status=success`;
    const cancelUrl = process.env.STRIPE_CANCEL_URL || `${process.env.BASE_URL || ""}/checkout.html?status=cancel`;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: customerEmail || undefined,
      line_items: [
        {
          price_data: {
            currency: "aed",
            product_data: { name: packageName || "Access Abroad Service" },
            unit_amount: Math.round(amount * 100) // AED -> fils
          },
          quantity: 1
        }
      ],
      success_url: successUrl,
      cancel_url: cancelUrl
    });

    return res.json({ ok: true, url: session.url });
  } catch (e) {
    return res.status(500).json({ ok: false, error: "Stripe session failed." });
  }
});

app.get("/api/health", (req, res) => res.json({ ok: true }));

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
