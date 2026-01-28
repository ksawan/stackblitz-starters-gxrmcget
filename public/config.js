// =========================================
// Access Abroad - Central Configuration File
// Change countries + pricing here (AED).
// =========================================

export const BRAND = {
  name: "Access Abroad",
  tagline: "Expanding Horizons, One Step at a Time",
  whatsapp: "+971 52 136 1920",
  whatsappLink: "https://wa.me/971521361920",
  email: "info@access-abroad.com",
  address: "Office 906, Yes Business Tower, Al Barsha-1, 122002, Dubai, United Arab Emirates"
};

// Add/remove countries here.
// IMPORTANT: If you add a country here, also create a matching file:
// /public/countries/<slug>.html
export const COUNTRIES = [
  {
    name: "Portugal",
    slug: "portugal",
    blurb: "Work permits, relocation pathways, and employer-led opportunities.",
    heroImg: "https://images.unsplash.com/photo-1525207934214-58e69a8f8a78?auto=format&fit=crop&w=1600&q=80"
  },
  {
    name: "Serbia",
    slug: "serbia",
    blurb: "Job-ready routes, documentation support, and smoother onboarding.",
    heroImg: "https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=1600&q=80"
  },
  {
    name: "Albania",
    slug: "albania",
    blurb: "Practical pathways for candidates seeking faster processing timelines.",
    heroImg: "https://images.unsplash.com/photo-1548345680-f5475ea5df84?auto=format&fit=crop&w=1600&q=80"
  },
  {
    name: "Belarus",
    slug: "belarus",
    blurb: "Structured support for eligible profiles and compliant submissions.",
    heroImg: "https://images.unsplash.com/photo-1529963183134-61a90db47eaf?auto=format&fit=crop&w=1600&q=80"
  },
  {
    name: "UAE",
    slug: "uae",
    blurb: "Dubai-based support for visas, employment documentation, and status services.",
    heroImg: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=80"
  }
];

// EDIT PRICES HERE (AED)
export const PRICING = [
  {
    id: "starter",
    name: "Starter",
    priceAed: 89.99,
    highlight: "Best for first-time applicants",
    features: [
      "Profile review + document checklist",
      "Country pathway guidance",
      "Application timeline plan",
      "WhatsApp support (7 days)"
    ]
  },
  {
    id: "standard",
    name: "Standard",
    priceAed: 249.99,
    highlight: "Most popular",
    features: [
      "Everything in Starter",
      "Document preparation & formatting",
      "Form filling support",
      "Submission readiness review",
      "WhatsApp support (30 days)"
    ]
  },
  {
    id: "premium",
    name: "Premium",
    priceAed: 499.99,
    highlight: "End-to-end support",
    features: [
      "Everything in Standard",
      "Dedicated case manager",
      "Employer-side requirement guidance",
      "Priority review (48 hours)",
      "WhatsApp support (60 days)"
    ]
  }
];
