export const siteConfig = {
  // Core brand
  name: "Instance",
  description: "AI Sales CRM for Instagram",
  longDescription:
    "Instance is an AI Sales CRM for Instagram that turns DMs into conversations, follow-ups, and booked calls so your team can focus on closing.",
  cta: "Start closing more from Instagram",

  // Base URL + primary OG image (NEXT_PUBLIC_SITE_URL recommended for SEO canonical base)
  // Note: Use www or non-www consistently - this should match your canonical domain
  url: process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_APP_URL || "https://tryinstance.vercel.app",
  ogImage: "/instance.sale.webp",

  // Domain and website identifiers
  // primary: canonical domain (without www for cleaner URLs, or with www if preferred)
  domains: {
    primary: "tryinstance.vercel.app", // Canonical domain (matches default url above)
    www: "tryinstance.vercel.app",
    nonWww: "tryinstance.vercel.app", // Non-www variant (for redirects if needed)
    local: "localhost:3000",
  },

  // Alternative website / product names
  websiteNames: [
    "Instance",
    "Instance CRM",
    "Instance Instagram CRM",
    "Instance Sales CRM",
    "Instance Instagram Sales CRM",
    "Instance Sales Automation",
    "Instance.sale AI Sales CRM",
    "Instance.sale Instagram DM CRM",
    "Instance.sale Sales Chat",
  ],

  // Core SEO keywords used across main pages
  mainKeywords: [
    "Instance.sale",
    "AI sales CRM",
    "Instagram CRM",
    "Instagram DM CRM",
    "Instagram leads",
    "Instagram lead management",
    "Instagram sales automation",
    "social media CRM",
    "DM automation",
    "sales chat automation",
    "AI sales agent",
    "follow-up automation",
    "auto follow up",
    "SaaS CRM for Instagram",
    "creator CRM",
    "agency CRM",
  ],

  // Author/Publisher info (used in Article/BlogPosting structured data)
  // Note: This represents the organization as author/publisher, not a person
  author: {
    name: "Sumama",
    twitter: "https://x.com/realsumama",
    github: "https://github.com/sumamakhan761", // adjust when you have a real org/user
    // linkedin: "https://www.linkedin.com/in/sumamakhan761",
    instagram: "https://www.instagram.com/thesumama",
    url: "https://tryinstance.vercel.app", // Should match siteConfig.url
  },

  analytics: {
    googleAnalyticsId: process.env.NEXT_PUBLIC_GA_ID || "",
  },

  // Search engine verification
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || "",
    bing: process.env.BING_SITE_VERIFICATION || "",
    yandex: process.env.YANDEX_SITE_VERIFICATION || "",
  },

  nav: {
    links: [
      { id: 1, name: "Product", href: "#product" },
      { id: 2, name: "How it works", href: "#how-it-works" },
      { id: 3, name: "Pricing", href: "#pricing" },
      { id: 4, name: "Login", href: "/login" },
      { id: 5, name: "Sign up", href: "/signup" },
    ],
  },

  // Social media links (used in Organization structured data sameAs)
  // These should match the company's official social accounts
  social: {
    twitter: "https://x.com/instance.sale",
    github: "https://github.com/sumamakhan761/tryinstance",
    linkedin: "https://www.linkedin.com/company/instance.sale",
    instagram: "https://www.instagram.com/instance.sale",
  },

  // Company information (used in Organization structured data, legal pages, contact)
  company: {
    name: "Instance",
    // Address fields - fill these if you want LocalBusiness schema (optional for Organization)
    address: "",
    city: "",
    state: "Berlin",
    country: "Germany",
    zipCode: "",
    email: "support@sumama.me",
    phone: "", // Add phone number if you want ContactPoint with telephone in structured data
    foundingDate: "2026",
    website: "https://tryinstance.vercel.app", // Should match siteConfig.url
    dba: ["Instance", "Instance"], // Doing Business As names
    trademarks: ["Instance"],
    businessType: "AI Sales CRM and automation platform",
  },
} as const;
